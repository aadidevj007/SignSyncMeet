/**
 * Devansh Adapter
 * 
 * Adapter to Devansh-47/Sign-Language-To-Text-and-Speech-Conversion semantics
 * Attribution: https://github.com/Devansh-47/Sign-Language-To-Text-and-Speech-Conversion
 * 
 * This adapter maps MediaPipe hand landmarks to Devansh's gesture classification approach
 * without bundling their codebase. We implement compatible semantics.
 */

import { HandLandmarker } from '@mediapipe/tasks-vision'

export interface HandShapeState {
  type: 'fist' | 'open' | 'flat' | 'L' | 'V' | 'OK' | 'point' | 'thumbs_up' | 'unknown'
  confidence: number
  hand: 'left' | 'right' | 'both'
}

export interface DevanshGesture {
  label: string
  confidence: number
  handshape: HandShapeState
  temporal: boolean // requires motion
}

/**
 * Compute finger angles from landmarks
 */
function computeFingerAngles(landmarks: any[]): {
  thumb: number
  index: number
  middle: number
  ring: number
  pinky: number
} {
  if (!landmarks || landmarks.length < 21) {
    return { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 }
  }

  // Thumb angle (wrist -> thumb tip)
  const thumbAngle = Math.atan2(
    landmarks[4].y - landmarks[0].y,
    landmarks[4].x - landmarks[0].x
  )

  // Index finger angle
  const indexAngle = Math.atan2(
    landmarks[8].y - landmarks[5].y,
    landmarks[8].x - landmarks[5].x
  )

  // Middle finger angle
  const middleAngle = Math.atan2(
    landmarks[12].y - landmarks[9].y,
    landmarks[12].x - landmarks[9].x
  )

  // Ring finger angle
  const ringAngle = Math.atan2(
    landmarks[16].y - landmarks[13].y,
    landmarks[16].x - landmarks[13].x
  )

  // Pinky angle
  const pinkyAngle = Math.atan2(
    landmarks[20].y - landmarks[17].y,
    landmarks[20].x - landmarks[17].x
  )

  return { thumb: thumbAngle, index: indexAngle, middle: middleAngle, ring: ringAngle, pinky: pinkyAngle }
}

/**
 * Compute inter-finger distances
 */
function computeDistances(landmarks: any[]): {
  thumbIndex: number
  indexMiddle: number
  middleRing: number
  ringPinky: number
} {
  if (!landmarks || landmarks.length < 21) {
    return { thumbIndex: 0, indexMiddle: 0, middleRing: 0, ringPinky: 0 }
  }

  const distance = (a: any, b: any) => {
    const dx = a.x - b.x
    const dy = a.y - b.y
    const dz = a.z - b.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }

  return {
    thumbIndex: distance(landmarks[4], landmarks[8]),
    indexMiddle: distance(landmarks[8], landmarks[12]),
    middleRing: distance(landmarks[12], landmarks[16]),
    ringPinky: distance(landmarks[16], landmarks[20])
  }
}

/**
 * Classify handshape from landmarks
 */
export function classifyHandShape(landmarks: any[], handIndex: number = 0): HandShapeState {
  if (!landmarks || landmarks.length < 21) {
    return { type: 'unknown', confidence: 0, hand: handIndex === 0 ? 'right' : 'left' }
  }

  const angles = computeFingerAngles(landmarks)
  const distances = computeDistances(landmarks)

  // Thumb-index pinch detection
  const thumbIndexDist = distances.thumbIndex
  const isPinched = thumbIndexDist < 0.05

  // Finger extension detection (tip above MCP)
  const indexExtended = landmarks[8].y < landmarks[5].y
  const middleExtended = landmarks[12].y < landmarks[9].y
  const ringExtended = landmarks[16].y < landmarks[13].y
  const pinkyExtended = landmarks[20].y < landmarks[17].y

  const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter(Boolean).length

  // Classify handshape
  if (isPinched && extendedCount === 0) {
    return { type: 'fist', confidence: 0.9, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (extendedCount === 4 && !isPinched) {
    return { type: 'open', confidence: 0.9, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (extendedCount === 1 && indexExtended) {
    return { type: 'point', confidence: 0.85, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (extendedCount === 2 && indexExtended && middleExtended) {
    return { type: 'V', confidence: 0.85, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (extendedCount === 1 && indexExtended && middleExtended && isPinched) {
    return { type: 'L', confidence: 0.8, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (isPinched && extendedCount === 1 && indexExtended && middleExtended) {
    return { type: 'OK', confidence: 0.8, hand: handIndex === 0 ? 'right' : 'left' }
  }

  if (extendedCount === 0 && landmarks[4].y < landmarks[3].y) {
    return { type: 'thumbs_up', confidence: 0.75, hand: handIndex === 0 ? 'right' : 'left' }
  }

  return { type: 'unknown', confidence: 0.5, hand: handIndex === 0 ? 'right' : 'left' }
}

/**
 * Map handshape to letter/word using Devansh semantics
 */
export async function mapHandShapeToLabel(
  handshape: HandShapeState,
  landmarks: any[],
  previousHandshapes: HandShapeState[] = []
): Promise<{ label: string; confidence: number } | null> {
  try {
    // Load mapping (will be cached)
    const mappingResponse = await fetch('/integrations/devansh/handshape_mapping.json')
    if (!mappingResponse.ok) {
      console.warn('Devansh mapping not found, using fallback')
      return mapHandShapeToLabelFallback(handshape)
    }

    const mapping = await mappingResponse.json()
    const key = `${handshape.type}_${handshape.hand}`
    
    if (mapping[key]) {
      return {
        label: mapping[key].label,
        confidence: handshape.confidence * (mapping[key].confidence || 0.8)
      }
    }

    return mapHandShapeToLabelFallback(handshape)
  } catch (error) {
    console.warn('Error loading Devansh mapping:', error)
    return mapHandShapeToLabelFallback(handshape)
  }
}

/**
 * Fallback mapping (basic A-Z gestures)
 */
function mapHandShapeToLabelFallback(handshape: HandShapeState): { label: string; confidence: number } | null {
  const mapping: Record<string, string> = {
    'point_right': 'A',
    'V_right': 'V',
    'L_right': 'L',
    'OK_right': 'O',
    'open_right': 'B',
    'fist_right': 'S',
    'thumbs_up_right': 'T'
  }

  const key = `${handshape.type}_${handshape.hand}`
  const label = mapping[key]
  
  if (label) {
    return { label, confidence: handshape.confidence * 0.7 }
  }

  return null
}

/**
 * Temporal smoothing for gesture sequences
 */
export class DevanshTemporalSmoother {
  private buffer: HandShapeState[] = []
  private readonly windowSize = 8
  private readonly stabilityThreshold = 5

  addHandShape(handshape: HandShapeState): HandShapeState | null {
    this.buffer.push(handshape)
    if (this.buffer.length > this.windowSize) {
      this.buffer.shift()
    }

    // Count occurrences of each type
    const counts: Record<string, number> = {}
    for (const hs of this.buffer) {
      const key = `${hs.type}_${hs.hand}`
      counts[key] = (counts[key] || 0) + 1
    }

    // Find most common
    let maxCount = 0
    let dominantKey = ''
    for (const [key, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count
        dominantKey = key
      }
    }

    // Only emit if stable
    if (maxCount >= this.stabilityThreshold) {
      const [type, hand] = dominantKey.split('_')
      return {
        type: type as HandShapeState['type'],
        confidence: maxCount / this.buffer.length,
        hand: hand as 'left' | 'right'
      }
    }

    return null
  }

  reset() {
    this.buffer = []
  }
}

/**
 * Text-to-Speech helper using Web Speech Synthesis
 */
export function speakText(text: string, lang: string = 'en-US'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not available')
    return
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = 0.9
  utterance.pitch = 1.0
  utterance.volume = 0.8

  window.speechSynthesis.speak(utterance)
}

/**
 * Main adapter function: process MediaPipe results and return gesture
 */
export async function processDevanshGesture(
  results: any,
  smoother: DevanshTemporalSmoother
): Promise<{ label: string; confidence: number } | null> {
  if (!results || !results.landmarks || results.landmarks.length === 0) {
    return null
  }

  // Process primary hand (first hand detected)
  const primaryLandmarks = results.landmarks[0]
  if (!primaryLandmarks || primaryLandmarks.length < 21) {
    return null
  }

  // Classify handshape
  const handshape = classifyHandShape(primaryLandmarks, 0)
  
  // Temporal smoothing
  const smoothed = smoother.addHandShape(handshape)
  if (!smoothed) {
    return null
  }

  // Map to label
  return mapHandShapeToLabel(smoothed, primaryLandmarks)
}

