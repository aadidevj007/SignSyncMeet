/**
 * Health Check Route
 * Returns service health status including ASR availability
 */

import express, { Request, Response, Router as ExpressRouter } from 'express'
import { whispercppHealthCheck } from '../services/asr/whispercpp'
import { whisperliveHealthCheck } from '../services/asr/whisperlive'

const router: ExpressRouter = express.Router()

const ASR_ENGINE = process.env.ASR_ENGINE || 'none'

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    let asrStatus = 'down'
    
    if (ASR_ENGINE !== 'none') {
      switch (ASR_ENGINE) {
        case 'whispercpp':
          asrStatus = (await whispercppHealthCheck()) ? 'up' : 'down'
          break
          
        case 'whisperlive':
          asrStatus = (await whisperliveHealthCheck()) ? 'up' : 'down'
          break
          
        case 'openai':
          asrStatus = 'up' // Assume always available
          break
      }
    }
    
    res.json({
      status: 'ok',
      asr: asrStatus,
      engine: ASR_ENGINE,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    res.status(500).json({
      status: 'error',
      error: error.message
    })
  }
})

export default router
