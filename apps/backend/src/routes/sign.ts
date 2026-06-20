import { Router as ExpressRouter } from 'express'
import { authMiddleware } from '../middleware/auth'

const router: ExpressRouter = ExpressRouter()

type SignVerifyRequestBody = {
  clipBase64?: string
  landmarks?: number[][]
  meta?: Record<string, unknown>
}

/**
 * POST /api/sign/verify
 * Optional server-side sign verification using heavy models (ONNX/Torch)
 * 
 * This is a stub endpoint. In production, integrate with:
 * - ONNX Runtime for Video-Swin models
 * - PyTorch for PoseFormerV2 models
 * - Or other server-side inference engines
 */
router.post('/verify', authMiddleware, async (req, res) => {
  const body = req.body as SignVerifyRequestBody

  if (!body.clipBase64 && !body.landmarks) {
    return res.status(400).json({ 
      error: 'clipBase64 or landmarks required',
      hint: 'Send either a video clip (base64) or pre-extracted landmarks array'
    })
  }

  try {
    // TODO: Integrate server-side model inference
    // Example integration points:
    // 1. Load ONNX model: const session = new ort.InferenceSession(modelPath)
    // 2. Process video frames or landmarks
    // 3. Return { text, confidence, source: 'server' }

    // For now, return 501 (Not Implemented) with guidance
    return res.status(501).json({
      error: 'Server-side sign verification not implemented',
      message: 'This endpoint is a placeholder for server-side model inference',
      guidance: [
        'To implement:',
        '1. Train or download a server-side model (Video-Swin, PoseFormerV2, etc.)',
        '2. Convert to ONNX or keep as PyTorch',
        '3. Integrate inference in this route',
        '4. Return { text, confidence, source: "server" }',
        '',
        'For now, the client-side TFJS model and template matching are used.'
      ]
    })
  } catch (e: any) {
    console.error('Sign verification error:', e)
    return res.status(500).json({ 
      error: 'Sign verification error', 
      details: e?.message || String(e) 
    })
  }
})

export default router

