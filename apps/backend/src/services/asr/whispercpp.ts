/**
 * Whisper.cpp ASR Service
 * HTTP proxy to local whisper.cpp server
 */

import axios from 'axios'

const ASR_HOST = process.env.ASR_HOST || '127.0.0.1'
const ASR_PORT = process.env.ASR_PORT || '8089'
const WHISPERCPP_URL = `http://${ASR_HOST}:${ASR_PORT}`

export interface ASRResult {
  text: string
  confidence: number
}

/**
 * Transcribe audio using whisper.cpp HTTP API
 */
export async function whispercppTranscribe(
  audioBase64: string,
  sampleRate: number = 16000
): Promise<ASRResult | null> {
  try {
    // Check if server is available
    try {
      await axios.get(`${WHISPERCPP_URL}/health`, { timeout: 2000 })
    } catch {
      console.warn('Whisper.cpp server not available')
      return null
    }
    
    // Send audio for transcription
    const response = await axios.post(
      `${WHISPERCPP_URL}/transcribe`,
      {
        audio: audioBase64,
        language: 'en', // Force English
        sample_rate: sampleRate
      },
      {
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
    
    if (response.data && response.data.text) {
      return {
        text: response.data.text.trim(),
        confidence: response.data.confidence || 0.85
      }
    }
    
    return null
  } catch (error: any) {
    console.error('Whisper.cpp transcription error:', error.message)
    return null
  }
}

/**
 * Check if whisper.cpp server is healthy
 */
export async function whispercppHealthCheck(): Promise<boolean> {
  try {
    const response = await axios.get(`${WHISPERCPP_URL}/health`, { timeout: 2000 })
    return response.status === 200
  } catch {
    return false
  }
}
