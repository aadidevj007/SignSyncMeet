/**
 * Sign Detection Worker Client - Safe Mode (Model-Free)
 * Wraps the Web Worker for rule-based gesture detection
 */

export interface SignPrediction {
  text: string
  label: string
  confidence: number
  source: 'tfjs' | 'template'
}

export interface Telemetry {
  fps: number
  hands: number
}

export class SignWorkerClient {
  private worker: Worker | null = null
  private onPredictionCallback: ((prediction: SignPrediction) => void) | null = null
  private onTelemetryCallback: ((telemetry: Telemetry) => void) | null = null
  private isReady = false

  constructor() {
    if (typeof window !== 'undefined' && typeof Worker !== 'undefined') {
      this.worker = new Worker(
        new URL('../workers/signDetector.worker.ts', import.meta.url),
        { type: 'module' }
      )
      
      this.worker.onmessage = (event) => {
        const { type, text, confidence, ok, fps, hands, msg } = event.data
        
        switch (type) {
          case 'ready':
            console.log('✅ Sign detector worker ready (Safe Mode)', ok)
            this.isReady = ok === true
            break
            
          case 'status':
            console.log('ℹ️ Worker status:', msg)
            break
            
          case 'telemetry':
            if (this.onTelemetryCallback && fps !== undefined) {
              this.onTelemetryCallback({
                fps: fps || 0,
                hands: hands || 0
              })
            }
            break
            
          case 'caption':
            if (this.onPredictionCallback && text) {
              this.onPredictionCallback({
                text,
                label: text,
                confidence: confidence || 0.85,
                source: 'template' // Rule-based, no model
              })
            }
            break
            
          case 'error':
            console.error('Worker error:', event.data.error)
            break
        }
      }
      
      this.worker.onerror = (error) => {
        console.error('Worker error:', error)
      }
      
      // Initialize worker (no model URLs needed in Safe Mode)
      this.worker.postMessage({ type: 'init' })
    }
  }

  setOnPrediction(callback: (prediction: SignPrediction) => void) {
    this.onPredictionCallback = callback
  }

  setOnTelemetry(callback: (telemetry: Telemetry) => void) {
    this.onTelemetryCallback = callback
  }

  async processFrame(video: HTMLVideoElement): Promise<void> {
    if (!this.worker || !this.isReady) return
    
    try {
      // Create ImageBitmap from video frame
      const bitmap = await createImageBitmap(video)
      const ts = performance.now()
      this.worker.postMessage({ type: 'frame', bitmap, ts }, [bitmap])
    } catch (error) {
      console.error('Error processing frame:', error)
    }
  }

  resetGesture() {
    if (this.worker && this.isReady) {
      this.worker.postMessage({ type: 'reset' })
      console.log('🔄 Gesture state reset')
    }
  }

  destroy() {
    if (this.worker) {
      this.worker.postMessage({ type: 'shutdown' })
      this.worker.terminate()
      this.worker = null
    }
    this.isReady = false
    this.onPredictionCallback = null
    this.onTelemetryCallback = null
  }

  isWorkerReady(): boolean {
    return this.isReady
  }
}
