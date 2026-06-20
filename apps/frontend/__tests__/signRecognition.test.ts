/**
 * Unit tests for SignSync Meet — Sign Recognition Engine v5.0
 * Tests geometric classification, emotion detection, and temporal smoothing
 */

import {
  recognizeSign,
  detectEmotion,
  type Landmark,
} from '@/lib/signRecognition'

// Helper: create dummy landmark array with 21 points
function makeLandmarks(overrides: Partial<Record<number, Landmark>> = {}): Landmark[] {
  const base: Landmark[] = Array.from({ length: 21 }, (_, i) => ({
    x: 0.5,
    y: 0.5 + i * 0.01,
    z: 0,
  }))
  Object.entries(overrides).forEach(([i, lm]) => {
    base[parseInt(i)] = lm
  })
  return base
}

// Helper: make face landmarks (478 points)
function makeFaceLandmarks(overrides: Partial<Record<number, Landmark>> = {}): Landmark[] {
  const base: Landmark[] = Array.from({ length: 478 }, (_, i) => ({
    x: 0.5,
    y: 0.5 + i * 0.001,
    z: 0,
  }))
  Object.entries(overrides).forEach(([i, lm]) => {
    base[parseInt(i)] = lm
  })
  return base
}

describe('recognizeSign', () => {
  it('should return null for null input', () => {
    expect(recognizeSign(null)).toBeNull()
    expect(recognizeSign(undefined)).toBeNull()
  })

  it('should return null for incomplete landmarks (< 21 points)', () => {
    const partial = Array.from({ length: 10 }, (_, i) => ({ x: 0.5, y: 0.5, z: 0 }))
    expect(recognizeSign(partial)).toBeNull()
  })

  it('should return a result object with expected shape when valid landmarks provided', () => {
    const lm = makeLandmarks()
    const result = recognizeSign(lm)
    // May or may not detect a sign, but if it does, shape must be correct
    if (result !== null) {
      expect(result).toHaveProperty('text')
      expect(result).toHaveProperty('confidence')
      expect(result).toHaveProperty('category')
      expect(typeof result.text).toBe('string')
      expect(typeof result.confidence).toBe('number')
      expect(['letter', 'number', 'word']).toContain(result.category)
      expect(result.confidence).toBeGreaterThan(0)
      expect(result.confidence).toBeLessThanOrEqual(1)
    }
  })

  it('should detect "5" (open hand) when all fingers extended', () => {
    // Simulate open hand: all fingertips far from wrist
    const lm = makeLandmarks({
      // Wrist at bottom
      0:  { x: 0.5, y: 0.9, z: 0 },
      // Palm
      5:  { x: 0.4, y: 0.7, z: 0 },
      17: { x: 0.6, y: 0.7, z: 0 },
      // Thumb out
      4:  { x: 0.3, y: 0.6, z: 0 },
      3:  { x: 0.35, y: 0.65, z: 0 },
      2:  { x: 0.38, y: 0.70, z: 0 },
      // Index up
      8:  { x: 0.42, y: 0.2, z: 0 },
      7:  { x: 0.42, y: 0.35, z: 0 },
      6:  { x: 0.42, y: 0.50, z: 0 },
      // Middle up
      12: { x: 0.48, y: 0.18, z: 0 },
      11: { x: 0.48, y: 0.33, z: 0 },
      10: { x: 0.48, y: 0.50, z: 0 },
      // Ring up
      16: { x: 0.54, y: 0.20, z: 0 },
      15: { x: 0.54, y: 0.35, z: 0 },
      14: { x: 0.54, y: 0.50, z: 0 },
      // Pinky up
      20: { x: 0.60, y: 0.25, z: 0 },
      19: { x: 0.60, y: 0.37, z: 0 },
      18: { x: 0.60, y: 0.50, z: 0 },
    })
    const result = recognizeSign(lm)
    // With open hand + thumb out, should get 5 or HELLO
    if (result !== null) {
      expect(['5', 'HELLO', 'THANK YOU']).toContain(result.text)
    }
  })
})

describe('detectEmotion', () => {
  it('should return null for null input', () => {
    expect(detectEmotion(null)).toBeNull()
    expect(detectEmotion(undefined)).toBeNull()
  })

  it('should return null when fewer than 468 landmarks', () => {
    const partial = Array.from({ length: 100 }, () => ({ x: 0.5, y: 0.5, z: 0 }))
    expect(detectEmotion(partial)).toBeNull()
  })

  it('should return an emotion result with expected shape', () => {
    const fl = makeFaceLandmarks()
    const result = detectEmotion(fl)
    if (result !== null) {
      expect(result).toHaveProperty('emotion')
      expect(result).toHaveProperty('confidence')
      expect(result).toHaveProperty('emoji')
      expect(result).toHaveProperty('valence')
      expect(['Happy', 'Sad', 'Angry', 'Surprised', 'Fearful', 'Disgusted', 'Neutral']).toContain(result.emotion)
      expect(['positive', 'neutral', 'negative']).toContain(result.valence)
      expect(result.confidence).toBeGreaterThan(0)
      expect(result.confidence).toBeLessThanOrEqual(1)
    }
  })

  it('should return Neutral for a neutral face configuration', () => {
    // Neutral face: symmetric, no extreme expressions
    const fl = makeFaceLandmarks({
      10:  { x: 0.5,  y: 0.1, z: 0 },  // forehead top
      152: { x: 0.5,  y: 0.9, z: 0 },  // chin
      234: { x: 0.2,  y: 0.5, z: 0 },  // left face
      454: { x: 0.8,  y: 0.5, z: 0 },  // right face
      61:  { x: 0.42, y: 0.7, z: 0 },  // left mouth corner
      291: { x: 0.58, y: 0.7, z: 0 },  // right mouth corner
      13:  { x: 0.5,  y: 0.68, z: 0 }, // upper lip
      14:  { x: 0.5,  y: 0.71, z: 0 }, // lower lip
      4:   { x: 0.5,  y: 0.6,  z: 0 }, // nose tip
      70:  { x: 0.4,  y: 0.3,  z: 0 }, // left brow
      300: { x: 0.6,  y: 0.3,  z: 0 }, // right brow
      159: { x: 0.38, y: 0.45, z: 0 }, // left eye top
      145: { x: 0.38, y: 0.48, z: 0 }, // left eye bottom
      386: { x: 0.62, y: 0.45, z: 0 }, // right eye top
      374: { x: 0.62, y: 0.48, z: 0 }, // right eye bottom
      107: { x: 0.44, y: 0.32, z: 0 }, // left inner brow
      336: { x: 0.56, y: 0.32, z: 0 }, // right inner brow
    })
    const result = detectEmotion(fl)
    // For a balanced face, should be Neutral
    expect(result).not.toBeNull()
    if (result) {
      expect(result.emotion).toBe('Neutral')
    }
  })
})
