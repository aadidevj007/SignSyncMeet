/**
 * WhisperLive ASR Service
 * WebSocket client for WhisperLive streaming transcription
 */

import WebSocket from 'ws'

const ASR_WS_URL = process.env.ASR_WS_URL || 'ws://127.0.0.1:9090'

let wsClient: WebSocket | null = null
let isConnected = false
let pendingTranscriptions: Map<string, (result: ASRResult | null) => void> = new Map()

export interface ASRResult {
  text: string
  confidence: number
}

/**
 * Connect to WhisperLive WebSocket
 */
function connectWebSocket(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (wsClient && isConnected) {
      resolve()
      return
    }
    
    try {
      wsClient = new WebSocket(ASR_WS_URL)
      
      wsClient.on('open', () => {
        console.log('✅ WhisperLive WebSocket connected')
        isConnected = true
        resolve()
      })
      
      wsClient.on('message', (data: WebSocket.Data) => {
        try {
          const message = JSON.parse(data.toString())
          
          if (message.type === 'transcript' && message.id) {
            const callback = pendingTranscriptions.get(message.id)
            if (callback) {
              callback({
                text: message.text || '',
                confidence: message.confidence || 0.85
              })
              pendingTranscriptions.delete(message.id)
            }
          }
        } catch (error) {
          console.error('Error parsing WhisperLive message:', error)
        }
      })
      
      wsClient.on('error', (error) => {
        console.error('WhisperLive WebSocket error:', error)
        isConnected = false
        reject(error)
      })
      
      wsClient.on('close', () => {
        console.log('WhisperLive WebSocket closed')
        isConnected = false
        wsClient = null
      })
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Transcribe audio using WhisperLive WebSocket
 */
export async function whisperliveTranscribe(
  audioBase64: string,
  sampleRate: number = 16000
): Promise<ASRResult | null> {
  try {
    // Ensure connection
    if (!isConnected || !wsClient) {
      await connectWebSocket()
    }
    
    if (!wsClient || !isConnected) {
      return null
    }
    
    // Generate request ID
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Send audio chunk
    wsClient.send(JSON.stringify({
      id: requestId,
      type: 'audio',
      audio: audioBase64,
      sample_rate: sampleRate,
      language: 'en' // Force English
    }))
    
    // Wait for response (with timeout)
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        pendingTranscriptions.delete(requestId)
        resolve(null)
      }, 5000)
      
      pendingTranscriptions.set(requestId, (result) => {
        clearTimeout(timeout)
        resolve(result)
      })
    })
  } catch (error: any) {
    console.error('WhisperLive transcription error:', error.message)
    return null
  }
}

/**
 * Check if WhisperLive is available
 */
export async function whisperliveHealthCheck(): Promise<boolean> {
  try {
    if (!isConnected || !wsClient) {
      await connectWebSocket()
    }
    return isConnected
  } catch {
    return false
  }
}

