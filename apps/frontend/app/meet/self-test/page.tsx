"use client";

import { useEffect, useRef, useState } from "react";
import CaptionsRails from "@/components/CaptionsRails";

type Entry={text:string;confidence:number;ts:number};

export default function SelfTest(){
  const [signCaps,setSign]=useState<Entry[]>([]);
  const [voiceCaps,setVoice]=useState<Entry[]>([]);
  const [status,setStatus]=useState({sign:"Waiting",voice:"Waiting"});
  const signOk= status.sign==="PASS"; 
  const voiceOk=status.voice==="PASS";
  const videoRef = useRef<HTMLVideoElement>(null);
  const workerRef = useRef<Worker|null>(null);
  const rafRef = useRef<number|undefined>(undefined);

  useEffect(()=>{
    // SIGN: play demo video to <video>, pipe frames to a temporary worker like detector does
    const v = document.createElement("video");
    v.src="/demo/hand_hello.mp4"; 
    v.loop=true; 
    v.muted=true; 
    v.playsInline=true;
    v.style.width = "640px";
    v.style.height = "480px";
    v.style.position = "absolute";
    v.style.opacity = "0";
    document.body.appendChild(v);
    videoRef.current = v;

    v.onplay=()=>{
      setStatus(s=>({...s,sign:"Detecting…"}));
      const w=new Worker(new URL("../../../workers/signDetector.worker.ts", import.meta.url), {type:"module"});
      workerRef.current = w;
      
      const loop=async ()=>{
        if(v.readyState >= 2 && w){
          try {
            const bmp = await createImageBitmap(v);
            w.postMessage({type:"frame",bitmap:bmp, ts:performance.now()},[bmp]);
          } catch (err) {
            console.warn('Frame error:', err);
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      
      w.onmessage=(ev:any)=>{
        const d=ev.data;
        if(d.type==="ready") {
          v.play();
          rafRef.current = requestAnimationFrame(loop);
        }
        if(d.type==="caption"){
          setSign(s=>[...s.slice(-19),{text:d.text,confidence:d.confidence,ts:Date.now()}]);
          if(d.text==="HELLO" || d.text==="HELLO?") setStatus(s=>({...s,sign:"PASS"}));
        }
      };
      w.postMessage({type:"init"});
    };

    v.onerror=()=>{
      setStatus(s=>({...s,sign:"FAIL (video not found)"}));
    };

    v.play().catch(()=>{ 
      setStatus(s=>({...s,sign:"FAIL (video blocked or not found)"})); 
    });

    // VOICE: use Web Speech loop
    const SR:any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if(SR){
      const rec = new SR(); 
      rec.lang="en-US"; 
      rec.continuous=true; 
      rec.interimResults=true;
      rec.onresult=(e:any)=>{
        let text=""; 
        for(let i=e.resultIndex;i<e.results.length;i++){ 
          text+=e.results[i][0].transcript; 
        }
        if(text.trim()){
          setVoice(v=>[...v.slice(-19),{text:text.trim(),confidence:.9,ts:Date.now()}]);
          setStatus(s=>({...s,voice:"PASS"}));
        }
      };
      rec.onerror=()=>setStatus(s=>({...s,voice:"FAIL (recognizer)"}));
      rec.onend=()=>{
        try { rec.start(); } catch {}
      };
      rec.start();
      
      // optional: speak to loop back into mic if allowed by system
      setTimeout(()=>{
        const utter = typeof window.speechSynthesis!=="undefined" ? new SpeechSynthesisUtterance("Hello this is a test") : null;
        if (utter) {
          utter.volume = 0.5;
          window.speechSynthesis.speak(utter);
        }
      }, 2000);
    } else {
      setStatus(s=>({...s,voice:"FAIL (no Web Speech)"}));
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (workerRef.current) {
        workerRef.current.postMessage({type:"shutdown"});
        workerRef.current.terminate();
      }
      if (v) {
        v.pause();
        document.body.removeChild(v);
      }
    };
  },[]);

  return (
    <div className="meet-root min-h-screen p-6">
      <div className="text-2xl font-semibold mb-3 text-white">Self-Test</div>
      <div className="flex gap-3 mb-4">
        <div className={`pill ${signOk?'bg-emerald-500/20 border-emerald-500 text-emerald-200':'bg-yellow-500/20 border-yellow-500 text-yellow-200'}`}>
          Sign: {status.sign}
        </div>
        <div className={`pill ${voiceOk?'bg-emerald-500/20 border-emerald-500 text-emerald-200':'bg-yellow-500/20 border-yellow-500 text-yellow-200'}`}>
          Voice: {status.voice}
        </div>
      </div>
      <div className="relative mt-4 h-[70vh] meet-stage rounded-2xl">
        <CaptionsRails sign={signCaps} voice={voiceCaps} clear={()=>{setSign([]);setVoice([]);}}/>
      </div>
    </div>
  );
}

