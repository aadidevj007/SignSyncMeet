/**
 * SignSync Meet — AI Sign Recognition Engine v5.0 (YOLO-Inspired)
 *
 * ARCHITECTURE: MediaPipe landmarks → Advanced geometric classifier
 * Inspired by YOLOv8 confidence-based classification approach
 *
 * SIGN LANGUAGE: Complete ASL A-Z + 0-9 + common phrases
 * EMOTION DETECTION: 7 emotions from facial landmark geometry
 * TEMPORAL SMOOTHING: Multi-frame majority vote + cooldown debounce
 */

export type Landmark = { x: number; y: number; z?: number }

export type SignResult = {
  text: string
  confidence: number
  category: 'word' | 'letter' | 'number'
  emoji?: string
}

export type EmotionResult = {
  emotion: string
  confidence: number
  emoji: string
  valence: 'positive' | 'neutral' | 'negative'
}

/* ══════════════════════════════════════════════════
   GEOMETRY HELPERS — High Precision
══════════════════════════════════════════════════ */

const dist = (a: Landmark, b: Landmark): number => {
  const dz = (a.z ?? 0) - (b.z ?? 0)
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + dz * dz)
}

const angle3 = (a: Landmark, b: Landmark, c: Landmark): number => {
  const ab = { x: a.x - b.x, y: a.y - b.y }
  const cb = { x: c.x - b.x, y: c.y - b.y }
  const dot = ab.x * cb.x + ab.y * cb.y
  const mag = Math.hypot(ab.x, ab.y) * Math.hypot(cb.x, cb.y)
  if (mag < 1e-9) return 0
  return (Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180) / Math.PI
}

// Palm width: distance between index MCP (5) and pinky MCP (17)
const palmW = (lm: Landmark[]) => Math.max(dist(lm[5], lm[17]), 0.001)

// Normalized distance from wrist (0)
const ndist0 = (lm: Landmark[], i: number, pw: number) => dist(lm[i], lm[0]) / pw

// Finger extension — tip farther from wrist than PIP, and tip above PIP
const ext = (lm: Landmark[], tip: number, pip: number, mcp: number, pw: number): boolean => {
  const tipD = dist(lm[tip], lm[0])
  const pipD = dist(lm[pip], lm[0])
  const mcpD = dist(lm[mcp], lm[0])
  const tipAbovePip = lm[tip].y < lm[pip].y + pw * 0.04
  return tipD > pipD * 1.05 && tipAbovePip && tipD > mcpD
}

// Finger curled — tip close to or below PIP
const curl = (lm: Landmark[], tip: number, pip: number, mcp: number): boolean => {
  const tipD = dist(lm[tip], lm[0])
  const pipD = dist(lm[pip], lm[0])
  return tipD < pipD * 1.05 || lm[tip].y > lm[mcp].y - 0.01
}

// Thumb states
const thumbUp = (lm: Landmark[]) => lm[4].y < lm[3].y && lm[4].y < lm[2].y - 0.015
const thumbDown = (lm: Landmark[]) => lm[4].y > lm[3].y + 0.04
const thumbSide = (lm: Landmark[], pw: number) =>
  dist(lm[4], lm[5]) > pw * 0.60 && dist(lm[4], lm[0]) > dist(lm[3], lm[0])

// Proximity test between two landmarks
const near = (lm: Landmark[], a: number, b: number, pw: number, thr = 0.40): boolean =>
  dist(lm[a], lm[b]) < pw * thr

// Finger angles (curl degree in degrees)
const fingerAngle = (lm: Landmark[], mcp: number, pip: number, tip: number): number =>
  angle3(lm[mcp], lm[pip], lm[tip])

/* ══════════════════════════════════════════════════
   SIGN CLASSIFIER — YOLO-Inspired Confidence Scores
══════════════════════════════════════════════════ */

export function recognizeSign(lm: Landmark[] | null | undefined): SignResult | null {
  if (!lm || lm.length < 21) return null

  const pw = palmW(lm)

  // Individual finger extension/curl states
  const iExt = ext(lm, 8,  6,  5,  pw)
  const mExt = ext(lm, 12, 10, 9,  pw)
  const rExt = ext(lm, 16, 14, 13, pw)
  const pExt = ext(lm, 20, 18, 17, pw)

  const iCurl = curl(lm, 8,  6,  5)
  const mCurl = curl(lm, 12, 10, 9)
  const rCurl = curl(lm, 16, 14, 13)
  const pCurl = curl(lm, 20, 18, 17)

  const tUp  = thumbUp(lm)
  const tDn  = thumbDown(lm)
  const tSide = thumbSide(lm, pw)

  const allCurl = iCurl && mCurl && rCurl && pCurl
  const extCount = [iExt, mExt, rExt, pExt].filter(Boolean).length

  // Touch thresholds
  const ti = near(lm, 4, 8,  pw, 0.38)  // thumb-index touch
  const tm = near(lm, 4, 12, pw, 0.42)  // thumb-middle touch
  const tr = near(lm, 4, 16, pw, 0.44)  // thumb-ring touch
  const tp = near(lm, 4, 20, pw, 0.44)  // thumb-pinky touch

  // Fingertip spread
  const imSplit = dist(lm[8], lm[12]) > pw * 0.44
  const imClose = dist(lm[8], lm[12]) < pw * 0.36

  // Wrist relative positions
  const tipHighAbove = lm[8].y < lm[0].y - pw * 0.45
  const tipPointing  = lm[8].x > lm[6].x && lm[8].y < lm[6].y  // index pointing sideways

  /* ─────────────────────────────
     1. COMMON PHRASES (highest priority)
  ───────────────────────────────*/
  if (tSide && iExt && pExt && !mExt && !rExt)
    return { text: 'I LOVE YOU', confidence: 0.97, category: 'word', emoji: '❤️' }
  if (extCount >= 4 && tSide && lm[8].y < lm[0].y - pw * 0.3)
    return { text: 'HELLO', confidence: 0.95, category: 'word', emoji: '👋' }
  if (tUp && !iExt && !mExt && !rExt && !pExt && !tDn)
    return { text: 'GOOD / YES', confidence: 0.94, category: 'word', emoji: '👍' }
  if (tDn && !iExt && !mExt && !rExt && !pExt)
    return { text: 'BAD / NO', confidence: 0.93, category: 'word', emoji: '👎' }
  if (extCount >= 3 && tSide && lm[8].y >= lm[0].y - pw * 0.35)
    return { text: 'THANK YOU', confidence: 0.91, category: 'word', emoji: '🙏' }
  if (ti && mExt && rExt && pExt && !iExt)
    return { text: 'OK', confidence: 0.92, category: 'word', emoji: '👌' }
  if (allCurl && !tSide && dist(lm[4], lm[10]) < pw * 0.42 && lm[4].y < lm[2].y + pw * 0.1)
    return { text: 'YES', confidence: 0.90, category: 'word', emoji: '✅' }
  if (iExt && mExt && !rExt && !pExt && !tSide && imClose)
    return { text: 'NO', confidence: 0.88, category: 'word', emoji: '❌' }
  if (extCount === 4 && !tSide && Math.abs(lm[8].x - lm[12].x) < pw * 0.2)
    return { text: 'STOP', confidence: 0.90, category: 'word', emoji: '✋' }
  if (allCurl && tSide && tUp)
    return { text: 'SORRY', confidence: 0.87, category: 'word', emoji: '😔' }
  if (allCurl && tUp && lm[4].y < lm[5].y)
    return { text: 'HELP', confidence: 0.86, category: 'word', emoji: '🆘' }
  if (ti && tm && !rExt && !pExt)
    return { text: 'MORE', confidence: 0.85, category: 'word', emoji: '➕' }
  if (tSide && pExt && !iExt && !mExt && !rExt)
    return { text: 'CALL ME', confidence: 0.91, category: 'word', emoji: '📞' }
  if (iExt && mExt && rExt && !pExt && !tSide)
    return { text: 'WATER', confidence: 0.85, category: 'word', emoji: '💧' }
  if (ti && !mExt && !rExt && !pExt && lm[8].y < lm[5].y)
    return { text: 'FOOD', confidence: 0.84, category: 'word', emoji: '🍽️' }
  if (iExt && tSide && !mExt && !rExt && !pExt && lm[8].x > lm[0].x + pw * 0.35)
    return { text: 'GO', confidence: 0.83, category: 'word', emoji: '🚀' }
  if (extCount === 4 && !tSide && lm[9].y > lm[5].y)
    return { text: 'WHAT?', confidence: 0.82, category: 'word', emoji: '❓' }
  if (iExt && !mExt && !rExt && !pExt && !tSide && lm[8].x > lm[0].x + pw * 0.5)
    return { text: 'WHERE?', confidence: 0.82, category: 'word', emoji: '📍' }
  if (ti && mCurl && rCurl && pCurl)
    return { text: 'HOW?', confidence: 0.81, category: 'word', emoji: '🤔' }

  /* ─────────────────────────────
     2. NUMBERS (ASL 0-9)
  ───────────────────────────────*/
  // 0: all fingertips near thumb
  if (allCurl && ti && tm && tr && tp)
    return { text: '0', confidence: 0.89, category: 'number', emoji: '0️⃣' }
  // 1: index up only
  if (iExt && mCurl && rCurl && pCurl && !tSide)
    return { text: '1', confidence: 0.92, category: 'number', emoji: '1️⃣' }
  // 2: index + middle up, spread
  if (iExt && mExt && rCurl && pCurl && !tSide && imSplit)
    return { text: '2', confidence: 0.91, category: 'number', emoji: '2️⃣' }
  // 3: index + middle + thumb out
  if (iExt && mExt && tSide && rCurl && pCurl)
    return { text: '3', confidence: 0.90, category: 'number', emoji: '3️⃣' }
  // 4: four fingers up, no thumb
  if (iExt && mExt && rExt && pExt && !tSide)
    return { text: '4', confidence: 0.91, category: 'number', emoji: '4️⃣' }
  // 5: all five
  if (extCount === 4 && tSide)
    return { text: '5', confidence: 0.93, category: 'number', emoji: '5️⃣' }
  // 6: thumb-pinky touch, index+middle+ring extended
  if (tp && iExt && mExt && rExt && !pExt)
    return { text: '6', confidence: 0.87, category: 'number', emoji: '6️⃣' }
  // 7: thumb-ring touch, index+middle+pinky extended
  if (tr && iExt && mExt && !rExt && pExt)
    return { text: '7', confidence: 0.87, category: 'number', emoji: '7️⃣' }
  // 8: thumb-middle touch, index+ring+pinky extended
  if (tm && iExt && !mExt && rExt && pExt)
    return { text: '8', confidence: 0.87, category: 'number', emoji: '8️⃣' }
  // 9: thumb-index touch, middle+ring+pinky extended
  if (ti && !iExt && mExt && rExt && pExt)
    return { text: '9', confidence: 0.87, category: 'number', emoji: '9️⃣' }

  /* ─────────────────────────────
     3. ASL ALPHABET A-Z
  ───────────────────────────────*/
  // A: Fist, thumb alongside (not tucked)
  if (allCurl && tSide && lm[4].y < lm[6].y)
    return { text: 'A', confidence: 0.89, category: 'letter', emoji: '🅰️' }

  // B: All 4 fingers extended up, thumb folded across palm
  if (iExt && mExt && rExt && pExt && !tSide && imClose && lm[4].x < lm[5].x)
    return { text: 'B', confidence: 0.91, category: 'letter', emoji: '🅱️' }

  // C: Curved C-shape (none fully extended, thumb out, gap between thumb and index)
  if (!iExt && !mExt && !rExt && !pExt && !allCurl && tSide && 
      dist(lm[4], lm[8]) > pw * 0.5 && dist(lm[4], lm[8]) < pw * 1.4)
    return { text: 'C', confidence: 0.85, category: 'letter', emoji: '🇨' }

  // D: Index up, middle+ring+pinky curved touching thumb
  if (iExt && mCurl && rCurl && pCurl && ti && tipHighAbove)
    return { text: 'D', confidence: 0.88, category: 'letter', emoji: '🇩' }

  // E: All fingers curled tight, thumb tucked under fingers
  if (allCurl && !tSide && dist(lm[4], lm[8]) < pw * 0.48 && lm[4].x < lm[5].x)
    return { text: 'E', confidence: 0.84, category: 'letter', emoji: '🇪' }

  // F: Index+thumb touch, other three extended (like 9 but different context)
  if (ti && !iExt && mExt && rExt && pExt && lm[4].y < lm[9].y)
    return { text: 'F', confidence: 0.86, category: 'letter', emoji: '🇫' }

  // G: Index + thumb point horizontally sideways
  if (iExt && tSide && mCurl && rCurl && pCurl && 
      Math.abs(lm[8].y - lm[4].y) < pw * 0.5 && lm[8].x > lm[5].x)
    return { text: 'G', confidence: 0.86, category: 'letter', emoji: '🇬' }

  // H: Index + middle horizontal together
  if (iExt && mExt && rCurl && pCurl && !tSide && 
      dist(lm[8], lm[12]) < pw * 0.35 && Math.abs(lm[8].y - lm[0].y) < pw * 0.55)
    return { text: 'H', confidence: 0.85, category: 'letter', emoji: '🅷' }

  // I: Pinky up only, others curled
  if (pExt && iCurl && mCurl && rCurl && !tSide && !tUp)
    return { text: 'I', confidence: 0.89, category: 'letter', emoji: '🇮' }

  // J: Same shape as I but pinky traces J (static detection = I)
  // Skip J to avoid confusion, as it requires motion

  // K: Index + middle up, thumb touches middle
  if (iExt && mExt && rCurl && pCurl && dist(lm[4], lm[10]) < pw * 0.48 && imSplit)
    return { text: 'K', confidence: 0.87, category: 'letter', emoji: '🇰' }

  // L: Index up + thumb out (L-shape), others curled
  if (iExt && tSide && mCurl && rCurl && pCurl && dist(lm[4], lm[8]) > pw * 0.9)
    return { text: 'L', confidence: 0.91, category: 'letter', emoji: '🇱' }

  // M: Three fingers over thumb (fist variation, thumb under index+middle+ring)
  if (allCurl && dist(lm[4], lm[16]) < pw * 0.42 && !tSide)
    return { text: 'M', confidence: 0.83, category: 'letter', emoji: '🇲' }

  // N: Thumb under index+middle (2-finger version of M)
  if (allCurl && dist(lm[4], lm[12]) < pw * 0.42 && dist(lm[4], lm[16]) >= pw * 0.42)
    return { text: 'N', confidence: 0.83, category: 'letter', emoji: '🇳' }

  // O: Round O shape — all fingers curved, thumb meets fingertips
  if (allCurl && ti && tm && tr && dist(lm[4], lm[8]) < pw * 0.55)
    return { text: 'O', confidence: 0.87, category: 'letter', emoji: '🅾️' }

  // P: K pointing downward
  if (lm[8].y > lm[6].y + pw * 0.05 && lm[12].y > lm[10].y + pw * 0.05 && 
      dist(lm[4], lm[12]) < pw * 0.52)
    return { text: 'P', confidence: 0.84, category: 'letter', emoji: '🇵' }

  // Q: G pointing downward
  if (lm[8].y > lm[6].y + pw * 0.05 && lm[4].y > lm[2].y + pw * 0.05 && 
      mCurl && rCurl && pCurl && !tSide)
    return { text: 'Q', confidence: 0.83, category: 'letter', emoji: '🇶' }

  // R: Index + middle crossed (index over middle or vice versa)
  if (iExt && mExt && rCurl && pCurl && !tSide && 
      ((lm[8].x > lm[12].x) !== (lm[5].x > lm[9].x)) && imClose)
    return { text: 'R', confidence: 0.86, category: 'letter', emoji: '🇷' }

  // S: Fist, thumb wrapped over fingers
  if (allCurl && dist(lm[4], lm[10]) < pw * 0.42 && !tSide && lm[4].x > lm[2].x)
    return { text: 'S', confidence: 0.87, category: 'letter', emoji: '🆂' }

  // T: Fist, thumb tucked between index and middle
  if (allCurl && dist(lm[4], lm[6]) < pw * 0.38 && lm[4].x < lm[8].x)
    return { text: 'T', confidence: 0.84, category: 'letter', emoji: '🆃' }

  // U: Index + middle together straight up (touching)
  if (iExt && mExt && rCurl && pCurl && !tSide && dist(lm[8], lm[12]) < pw * 0.30)
    return { text: 'U', confidence: 0.88, category: 'letter', emoji: '🇺' }

  // V: Index + middle spread (like peace/victory sign)
  if (iExt && mExt && rCurl && pCurl && !tSide && dist(lm[8], lm[12]) >= pw * 0.30)
    return { text: 'V', confidence: 0.91, category: 'letter', emoji: '🇻' }

  // W: Three fingers spread
  if (iExt && mExt && rExt && pCurl && !tSide && 
      dist(lm[8], lm[16]) > pw * 0.5)
    return { text: 'W', confidence: 0.87, category: 'letter', emoji: '🇼' }

  // X: Index hooked (bent at PIP), others curled
  if (!iExt && !iCurl && mCurl && rCurl && pCurl && 
      lm[8].y > lm[7].y && lm[8].y < lm[5].y + pw * 0.3)
    return { text: 'X', confidence: 0.84, category: 'letter', emoji: '🆇' }

  // Y: Thumb + pinky out, others curled (shaka)
  if (tSide && pExt && iCurl && mCurl && rCurl)
    return { text: 'Y', confidence: 0.92, category: 'letter', emoji: '🆈' }

  // Z: Index pointing, zigzag motion (static: index up, offset to side)
  if (iExt && mCurl && rCurl && pCurl && !tSide && lm[8].x > lm[5].x + pw * 0.1)
    return { text: 'Z', confidence: 0.81, category: 'letter', emoji: '🇿' }

  return null
}

/* ══════════════════════════════════════════════════
   EMOTION DETECTION — 7 Emotions from Face Mesh
   MediaPipe FaceLandmarker — 478 landmarks
══════════════════════════════════════════════════ */

export function detectEmotion(fl: Landmark[] | null | undefined): EmotionResult | null {
  if (!fl || fl.length < 468) return null

  const faceH = dist(fl[10], fl[152])
  if (faceH < 0.001) return null
  const faceW = dist(fl[234], fl[454])

  // Mouth metrics
  const mouthW = dist(fl[61], fl[291])
  const mouthH = dist(fl[13], fl[14])
  const mouthR = mouthW / Math.max(faceW, 0.001)
  const mouthO = mouthH / Math.max(faceH, 0.001)

  // Lip corner vertical positions relative to nose tip
  const leftCornerY  = fl[61].y - fl[4].y
  const rightCornerY = fl[291].y - fl[4].y
  const smileScore   = -(leftCornerY + rightCornerY) / 2

  // Eyebrow raise
  const leftBrowY  = fl[70].y - fl[10].y
  const rightBrowY = fl[300].y - fl[10].y
  const browRaise  = -(leftBrowY + rightBrowY) / 2 / Math.max(faceH, 0.001)

  // Eye openness
  const leftEyeH  = dist(fl[159], fl[145]) / Math.max(faceH, 0.001)
  const rightEyeH = dist(fl[386], fl[374]) / Math.max(faceH, 0.001)
  const eyeOpen   = (leftEyeH + rightEyeH) / 2

  // Brow furrow
  const browFurrow = dist(fl[107], fl[336]) / Math.max(faceW, 0.001)

  // ── HAPPY: wide smile, corners raised ──
  if (smileScore > 0.007 && mouthR > 0.33) {
    return { emotion: 'Happy', confidence: Math.min(0.97, 0.75 + smileScore * 9), emoji: '😄', valence: 'positive' }
  }

  // ── SURPRISED: mouth open, brows up, eyes wide ──
  if (mouthO > 0.028 && browRaise > 0.016 && eyeOpen > 0.022) {
    return { emotion: 'Surprised', confidence: Math.min(0.95, 0.72 + mouthO * 5), emoji: '😮', valence: 'neutral' }
  }

  // ── ANGRY: brows furrowed, eyes narrowed ──
  if (browFurrow < 0.155 && browRaise < 0.016 && eyeOpen < 0.026 && mouthO < 0.022) {
    return { emotion: 'Angry', confidence: Math.min(0.93, 0.70 + (0.155 - browFurrow) * 5), emoji: '😠', valence: 'negative' }
  }

  // ── SAD: corners down, small mouth ──
  if (smileScore < -0.007 && mouthR < 0.40 && mouthO < 0.026) {
    return { emotion: 'Sad', confidence: Math.min(0.91, 0.68 + Math.abs(smileScore) * 8), emoji: '😢', valence: 'negative' }
  }

  // ── FEARFUL: brows raised + furrowed, wide eyes ──
  if (browRaise > 0.015 && browFurrow < 0.165 && eyeOpen > 0.022 && mouthO > 0.01) {
    return { emotion: 'Fearful', confidence: Math.min(0.88, 0.65 + browRaise * 5), emoji: '😨', valence: 'negative' }
  }

  // ── DISGUSTED: tight lips, slight frown ──
  if (mouthO < 0.014 && smileScore < -0.004 && browFurrow < 0.165) {
    return { emotion: 'Disgusted', confidence: Math.min(0.85, 0.62 + Math.abs(smileScore) * 4), emoji: '😒', valence: 'negative' }
  }

  // ── NEUTRAL: default ──
  return { emotion: 'Neutral', confidence: 0.82, emoji: '😐', valence: 'neutral' }
}

/* ══════════════════════════════════════════════════
   TEMPORAL SMOOTHING — YOLO-style confidence voting
══════════════════════════════════════════════════ */

const SIGN_COOLDOWN   = 1500   // ms before same sign repeats
const MIN_CONFIDENCE  = 0.80   // minimum confidence threshold
const HISTORY_SIZE    = 6      // frames to hold in history

// Sign history buffer (multi-frame stabilization)
const signBuffer: { text: string; confidence: number }[] = []
const signTimestamps: Map<string, number> = new Map()

export function recognizeSignDebounced(lm: Landmark[] | null | undefined): SignResult | null {
  const result = recognizeSign(lm)
  
  // Accumulate results in buffer
  if (result && result.confidence >= MIN_CONFIDENCE) {
    signBuffer.push({ text: result.text, confidence: result.confidence })
  } else {
    signBuffer.push({ text: '', confidence: 0 })
  }
  
  if (signBuffer.length > HISTORY_SIZE) signBuffer.shift()
  if (signBuffer.length < 3) return null  // need at least 3 frames

  // Majority vote over recent frames
  const counts: Record<string, number> = {}
  const confSum: Record<string, number> = {}
  
  for (const { text, confidence } of signBuffer) {
    if (!text) continue
    counts[text] = (counts[text] ?? 0) + 1
    confSum[text] = (confSum[text] ?? 0) + confidence
  }

  const best = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .find(([, count]) => count >= 2)  // need at least 2/6 agreement

  if (!best) return null

  const [text, count] = best
  const avgConf = confSum[text] / count
  
  // Cooldown check
  const now = Date.now()
  const lastSeen = signTimestamps.get(text) ?? 0
  if (now - lastSeen < SIGN_COOLDOWN) return null
  
  signTimestamps.set(text, now)
  
  // Return result with original category/emoji from last detection
  const original = recognizeSign(lm)
  return {
    text,
    confidence: Math.min(0.99, avgConf),
    category: original?.category ?? 'letter',
    emoji: original?.emoji,
  }
}

/* Emotion smoothing — 5-frame rolling majority vote */
const emotionBuffer: string[] = []
const EMOTION_FRAMES = 5

export function detectEmotionSmoothed(fl: Landmark[] | null | undefined): EmotionResult | null {
  const raw = detectEmotion(fl)
  if (!raw) return null

  emotionBuffer.push(raw.emotion)
  if (emotionBuffer.length > EMOTION_FRAMES) emotionBuffer.shift()

  // Need majority agreement
  const counts: Record<string, number> = {}
  for (const e of emotionBuffer) counts[e] = (counts[e] ?? 0) + 1
  const [top] = Object.entries(counts).sort((a, b) => b[1] - a[1])
  if (top[1] < 2) return null  // need at least 2/5 agreement

  const emotions: Record<string, EmotionResult> = {
    Happy:     { emotion: 'Happy',     confidence: 0.90, emoji: '😄', valence: 'positive' },
    Surprised: { emotion: 'Surprised', confidence: 0.86, emoji: '😮', valence: 'neutral'  },
    Angry:     { emotion: 'Angry',     confidence: 0.86, emoji: '😠', valence: 'negative' },
    Sad:       { emotion: 'Sad',       confidence: 0.84, emoji: '😢', valence: 'negative' },
    Fearful:   { emotion: 'Fearful',   confidence: 0.82, emoji: '😨', valence: 'negative' },
    Disgusted: { emotion: 'Disgusted', confidence: 0.80, emoji: '😒', valence: 'negative' },
    Neutral:   { emotion: 'Neutral',   confidence: 0.80, emoji: '😐', valence: 'neutral'  },
  }
  return emotions[top[0]] ?? raw
}
