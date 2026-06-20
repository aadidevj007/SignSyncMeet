/* eslint-disable no-restricted-globals */

import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

type InitMsg  = { type:'init'; rfUrl?: string };
type FrameMsg = { type:'frame'; bitmap: ImageBitmap; ts?: number };
type ResetMsg = { type:'reset' };
type ShutMsg  = { type:'shutdown' };
type InMsg = InitMsg | FrameMsg | ResetMsg | ShutMsg;

type OutMsg =
  | { type:'ready'; ok:boolean }
  | { type:'telemetry'; fps:number; hands:number }
  | { type:'caption'; text:string; confidence:number }
  | { type:'status'; msg:string };

let hands: HandLandmarker|null = null;
let RF_URL = "";

const CFG = {
  WINDOW: 5,
  MIN_HOLD_MS: 260,
  COOLDOWN_MS: 900,
  STABLE_VEL_EPS: 0.022,
  WAVE_MS: 900,
  WAVE_SWINGS: 2,
  RF_TIMEOUT: 250, // ms; if RF slower than this, fallback to rules immediately
};

let lastEmit=0, stableSince=0, lastVec:Float32Array|null=null, lastWristX:number|null=null, swings=0, lastSwing=0;
let lastFpsTick=0, frames=0;
const labelsWin:string[]=[]; const confsWin:number[]=[];

const now = ()=> (self as any).performance?.now?.() ?? Date.now();

// --- helpers
function normalize(d:any){
  if(!d || d.handedness.length===0) return null;
  const pts=d.landmarks[0];
  const xs=pts.map((p:any)=>p.x), ys=pts.map((p:any)=>p.y);
  const minx=Math.min(...xs), maxx=Math.max(...xs); const miny=Math.min(...ys), maxy=Math.max(...ys);
  const cx=(minx+maxx)/2, cy=(miny+maxy)/2, scale=Math.max(maxx-minx,maxy-miny)||1e-3;
  const vec:number[]=[]; for(const p of pts) vec.push((p.x-cx)/scale,(p.y-cy)/scale);
  return { vec:new Float32Array(vec), pts, wristX:(pts[0].x-cx)/scale };
}

function velocity(a:Float32Array,b:Float32Array|null){ 
  if(!b) return 0; 
  let s=0; 
  for(let i=0;i<a.length;i++){
    const d=a[i]-b[i]; 
    s+=d*d;
  } 
  return Math.sqrt(s/a.length); 
}

// --- rule-based (20 signs)
function angleOK(pts:any, tip:number, pip:number, mcp:number){
  const tx=pts[tip].x-pts[pip].x, ty=pts[tip].y-pts[pip].y;
  const px=pts[pip].x-pts[mcp].x, py=pts[pip].y-pts[mcp].y;
  const dot = tx*px+ty*py, n = Math.hypot(tx,ty)*Math.hypot(px,py)||1e-6;
  return (dot/n) > 0.86;
}

function thumbUp(pts:any){
  const tip=4, mcp=2, wrist=0;
  const dxT=pts[tip].x-pts[wrist].x, dyT=pts[tip].y-pts[wrist].y;
  const dxM=pts[mcp].x-pts[wrist].x, dyM=pts[mcp].y-pts[wrist].y;
  const vertical = Math.abs(dxT) < Math.abs(dyT)*0.75;
  return Math.hypot(dxT,dyT)>Math.hypot(dxM,dyM) && vertical;
}

function classifyRules(pts:any){
  const ext = {
    thumb: thumbUp(pts),
    index: angleOK(pts,8,6,5),
    middle: angleOK(pts,12,10,9),
    ring: angleOK(pts,16,14,13),
    pinky: angleOK(pts,20,18,17)
  };
  const nExt = [ext.thumb,ext.index,ext.middle,ext.ring,ext.pinky].filter(Boolean).length;
  // Static
  if (ext.thumb && !ext.index && !ext.middle && !ext.ring && !ext.pinky) return {label:'YES', conf:0.96};
  if (!ext.thumb && !ext.index && !ext.middle && !ext.ring && !ext.pinky) return {label:'FIST', conf:0.95};
  if (ext.thumb && ext.index && ext.middle && ext.ring && ext.pinky)     return {label:'FIVE', conf:0.94};
  if (!ext.thumb && ext.index && !ext.middle && !ext.ring && !ext.pinky) return {label:'ONE', conf:0.93};
  if (!ext.thumb && ext.index && ext.middle && !ext.ring && !ext.pinky)  return {label:'TWO', conf:0.92};
  if (!ext.thumb && ext.index && ext.middle && ext.ring && !ext.pinky)   return {label:'THREE', conf:0.92};
  if (!ext.thumb && ext.index && ext.middle && ext.ring && ext.pinky)    return {label:'FOUR', conf:0.92};
  // OK
  const okDist = Math.hypot(pts[8].x-pts[4].x, pts[8].y-pts[4].y);
  if (okDist < 0.035 && ext.thumb && ext.index) return {label:'OK', conf:0.91};
  // STOP (open palm vertical)
  const xs = pts.map((p:any)=>p.x), ys = pts.map((p:any)=>p.y);
  const spanX = Math.max(...xs)-Math.min(...xs), spanY = Math.max(...ys)-Math.min(...ys);
  const openPalm = (nExt>=4);
  if (openPalm && spanY > spanX*1.2) return {label:'STOP', conf:0.90};
  // HELLO? (upgrade to HELLO when swings met)
  if (openPalm) return {label:'HELLO?', conf:0.75};
  return {label:'', conf:0};
}

async function boot() {
  const fileset = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm');
  hands = await HandLandmarker.createFromOptions(fileset, {
    baseOptions:{ modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' },
    runningMode:'VIDEO', numHands:1
  });
}

async function tryRF(vec: Float32Array): Promise<{label:string,conf:number}|null>{
  if (!RF_URL) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(()=>ctrl.abort(), CFG.RF_TIMEOUT);
    const r = await fetch(RF_URL + "/predict", {
      method:"POST", headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ mode: "auto", vector: Array.from(vec) }),
      signal: ctrl.signal
    });
    clearTimeout(t);
    if (!r.ok) return null;
    const j = await r.json();
    return { label: j.label, conf: j.confidence ?? 0.9 };
  } catch { return null; }
}

self.onmessage = async (e: MessageEvent<InMsg>)=>{
  const m=e.data as any;
  if (m.type==='init'){ 
    RF_URL = m.rfUrl || ""; 
    await boot(); 
    postMessage({type:'ready', ok:true}); 
    return; 
  }
  if (m.type==='reset'){ 
    lastEmit=0; 
    stableSince=0; 
    lastVec=null; 
    lastWristX=null; 
    swings=0; 
    lastSwing=0; 
    labelsWin.length=0; 
    confsWin.length=0; 
    return; 
  }
  if (m.type==='shutdown'){ 
    (self as any).close(); 
    return; 
  }
  if (m.type==='frame'){
    if(!hands) return;

    const ts = m.ts ?? now();
    const det = hands.detectForVideo(m.bitmap as any, ts);
    (m.bitmap as any).close?.();

    frames++; const tnow=now();
    if(tnow-lastFpsTick>1000){ 
      postMessage({type:'telemetry', fps:frames, hands:(det?.handedness?.length||0)}); 
      frames=0; 
      lastFpsTick=tnow; 
    }

    const norm = normalize(det);
    if (!norm){ 
      stableSince=0; 
      labelsWin.length=0; 
      confsWin.length=0; 
      return; 
    }

    // wave tracker
    if(lastWristX!==null){ 
      const dx = norm.wristX - lastWristX; 
      const dir = dx>0.02?1: dx<-0.02?-1:0; 
      if(dir!==0 && dir!==lastSwing){ 
        swings++; 
        lastSwing=dir; 
      } 
      if((tnow-lastEmit)>CFG.WAVE_MS) swings=Math.max(0,swings-1); 
    }
    lastWristX = norm.wristX;

    const vel = velocity(norm.vec, lastVec); 
    lastVec = norm.vec;
    const stable = vel < CFG.STABLE_VEL_EPS;

    if(stable){
      if(stableSince===0) stableSince=tnow;

      // Prefer RF if available (fast timeout), else rules
      let label = "", conf = 0;
      const rf = await tryRF(norm.vec);
      if (rf){ 
        label = rf.label; 
        conf = rf.conf; 
      } else {
        ({label, conf} = classifyRules(norm.pts));
        if (label==='HELLO?' && swings>=CFG.WAVE_SWINGS){ 
          label='HELLO'; 
          conf=0.96; 
        }
      }

      labelsWin.push(label); if(labelsWin.length>CFG.WINDOW) labelsWin.shift();
      confsWin.push(conf);   if(confsWin.length>CFG.WINDOW)   confsWin.shift();

      const held = (tnow - stableSince) >= CFG.MIN_HOLD_MS;
      const majority = labelsWin.filter(Boolean).sort((a,b)=> labelsWin.filter(v=>v===b).length - labelsWin.filter(v=>v===a).length)[0] || '';
      const confAvg = confsWin.reduce((a,b)=>a+b,0)/(confsWin.length||1);

      const allowed = ['YES','NO','HELLO','THANK YOU','PLEASE','SORRY','HELP','STOP','GO','LOVE','WHAT','WHERE','WHO','FIVE','FIST','ONE','TWO','THREE','FOUR','OK','HELLO?'];
      if( majority && allowed.includes(majority) && held && confAvg>=0.85 && (tnow-lastEmit)>CFG.COOLDOWN_MS ){
        lastEmit = tnow;
        const finalText = (majority==='HELLO?') ? 'HELLO' : majority;
        postMessage({ type:'caption', text: finalText, confidence: Math.min(1, confAvg) });
        labelsWin.length=0; confsWin.length=0;
      }
    } else { 
      stableSince=0; 
      labelsWin.length=0; 
      confsWin.length=0; 
    }
  }
};
