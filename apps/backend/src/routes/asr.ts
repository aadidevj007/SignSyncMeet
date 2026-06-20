/**
 * ASR (Automatic Speech Recognition) Routes
 * Handles voice-to-text transcription via whisper.cpp, WhisperLive, or OpenAI
 */

import express, { Request, Response, Router as ExpressRouter } from 'express'
import { whispercppTranscribe, whispercppHealthCheck } from '../services/asr/whispercpp'
import { whisperliveTranscribe } from '../services/asr/whisperlive'
import { openaiTranscribe } from '../services/asr/openai'

const router: ExpressRouter = express.Router()

const ASR_ENGINE = process.env.ASR_ENGINE || 'none'

interface ASRChunkRequest {
  audio: string // base64 PCM16
  language: string // 'en' only
  sampleRate: number
}

/**
 * POST /api/asr/chunk
 * Transcribe audio chunk
 */
router.post('/chunk', async (req: Request, res: Response): Promise<any> => {
  try {
    if (ASR_ENGINE === 'none') {
      return res.status(501).json({
        error: 'ASR engine not configured',
        message: 'Set ASR_ENGINE environment variable'
      })
      }

    const { audio, language, sampleRate }: ASRChunkRequest = req.body
    
    if (!audio) {
      return res.status(400).json({ error: 'Missing audio data' })
    }
    
    // Force English-only
    if (language !== 'en') {
      return res.status(400).json({ error: 'Only English (en) is supported' })
    }
    
    let result
    
    switch (ASR_ENGINE) {
      case 'whispercpp':
        result = await whispercppTranscribe(audio, sampleRate)
        break
        
      case 'whisperlive':
        result = await whisperliveTranscribe(audio, sampleRate)
        break
        
      case 'openai':
        result = await openaiTranscribe(audio, sampleRate)
        break
        
      default:
        return res.status(501).json({
          error: `Unsupported ASR engine: ${ASR_ENGINE}`
      })
    }

    if (!result) {
      return res.status(503).json({
        error: 'ASR service unavailable'
      })
    }
    
    res.json({
      text: result.text,
      confidence: result.confidence,
      source: ASR_ENGINE
    })
  } catch (error: any) {
    console.error('ASR transcription error:', error)
    res.status(500).json({
      error: 'Transcription failed',
      message: error.message
    })
  }
})

/**
 * GET /api/asr/health
 * Check ASR service health
 */
router.get('/health', async (req: Request, res: Response): Promise<any> => {
  try {
    if (ASR_ENGINE === 'none') {
      return res.json({ asr: 'down', engine: 'none' })
    }
    
    let isHealthy = false
    
    switch (ASR_ENGINE) {
      case 'whispercpp':
        isHealthy = await whispercppHealthCheck()
        break
        
      case 'whisperlive':
        // Check WebSocket connection
        isHealthy = false // TODO: Implement health check
        break
        
      case 'openai':
        isHealthy = true // Assume OpenAI is always available
        break
    }
    
    res.json({
      asr: isHealthy ? 'up' : 'down',
      engine: ASR_ENGINE
    })
  } catch (error) {
    res.json({ asr: 'down', engine: ASR_ENGINE })
  }
})

export default router
