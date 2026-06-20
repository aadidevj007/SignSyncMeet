/**
 * ASR (Automatic Speech Recognition) Client v2.0
 * Uses Web Speech API (primary) + OpenAI Whisper API (fallback/enhancement)
 *
 * Strategy:
 * 1. Web Speech API for real-time streaming (low latency)
 * 2. OpenAI Whisper via /api/transcribe for high-accuracy fallback
 */

export interface ASRResponse {
  text: string
  confidence: number
  source: 'webspeech' | 'whisper' | 'openai'
  isPartial?: boolean
  language?: string
}

export class ASRClient {
  private onTranscriptCallback: ((response: ASRResponse) => void) | null = null
  private recognition: any = null
  private isRunning = false
  private shouldRun = false
  private restartTimer: ReturnType<typeof setTimeout> | null = null
  private mediaRecorder: MediaRecorder | null = null
  private audioChunks: Blob[] = []
  private whisperTimer: ReturnType<typeof setInterval> | null = null
  private stream: MediaStream | null = null
  private silenceTimer: ReturnType<typeof setTimeout> | null = null

  constructor() {}

  /**
   * Initialize with microphone stream
   */
  async initialize(stream?: MediaStream): Promise<void> {
    if (stream) this.stream = stream
  }

  /**
   * Set callback for transcript updates
   */
  setOnTranscript(callback: (response: ASRResponse) => void) {
    this.onTranscriptCallback = callback
  }

  /**
   * Start recognition (Web Speech API primary)
   */
  start(muted = false): void {
    if (muted) return
    this.shouldRun = true
    this.startWebSpeech()
  }

  /**
   * Stop all recognition
   */
  stop(): void {
    this.shouldRun = false
    this.isRunning = false
    if (this.restartTimer) { clearTimeout(this.restartTimer); this.restartTimer = null }
    if (this.silenceTimer) { clearTimeout(this.silenceTimer); this.silenceTimer = null }
    if (this.whisperTimer) { clearInterval(this.whisperTimer); this.whisperTimer = null }
    try { this.recognition?.stop() } catch {}
    try { if (this.mediaRecorder?.state !== 'inactive') this.mediaRecorder?.stop() } catch {}
  }

  /**
   * Web Speech API — real-time continuous recognition
   */
  private startWebSpeech(): void {
    if (typeof window === 'undefined') return
    const SpeechAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechAPI) {
      console.warn('Web Speech API not available, using Whisper only')
      this.startWhisperRecording()
      return
    }

    this.recognition = new SpeechAPI()
    this.recognition.continuous    = true
    this.recognition.interimResults = true
    this.recognition.lang          = 'en-US'
    this.recognition.maxAlternatives = 3

    this.recognition.onstart = () => {
      this.isRunning = true
    }

    this.recognition.onresult = (e: any) => {
      let finalText = ''
      let interimText = ''

      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript
        const confidence = e.results[i][0].confidence ?? 0.85

        if (e.results[i].isFinal) {
          finalText += transcript + ' '
          if (finalText.trim().length > 1) {
            this.onTranscriptCallback?.({
              text: finalText.trim(),
              confidence: Math.max(0.7, confidence),
              source: 'webspeech',
              isPartial: false,
            })
          }
        } else {
          interimText += transcript
        }
      }

      // Emit interim for real-time feel (optional)
      if (interimText.trim().length > 2) {
        this.onTranscriptCallback?.({
          text: interimText.trim(),
          confidence: 0.7,
          source: 'webspeech',
          isPartial: true,
        })
      }
    }

    this.recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        console.warn('Web Speech blocked, falling back to Whisper')
        this.shouldRun = false
        this.startWhisperRecording()
      } else if (e.error === 'aborted') {
        // Normal stop
      } else {
        console.warn(`Web Speech error: ${e.error}`)
      }
      this.isRunning = false
    }

    this.recognition.onend = () => {
      this.isRunning = false
      if (this.shouldRun) {
        this.restartTimer = setTimeout(() => {
          if (this.shouldRun) {
            try { this.recognition?.start() } catch {}
          }
        }, 250)
      }
    }

    try {
      this.recognition.start()
    } catch (e) {
      console.warn('Web Speech start failed:', e)
    }
  }

  /**
   * Whisper API recording — buffers audio and sends to /api/transcribe
   */
  private startWhisperRecording(): void {
    if (!this.stream) return
    
    try {
      const options = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? { mimeType: 'audio/webm;codecs=opus' }
        : MediaRecorder.isTypeSupported('audio/webm')
        ? { mimeType: 'audio/webm' }
        : {}

      this.mediaRecorder = new MediaRecorder(this.stream, options)
      this.audioChunks = []

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.audioChunks.push(e.data)
      }

      this.mediaRecorder.onstop = () => {
        this.sendToWhisper()
        this.audioChunks = []
      }

      // Collect audio in 5s chunks
      this.mediaRecorder.start(5000)
      
      // Auto-send every 5s
      this.whisperTimer = setInterval(() => {
        if (this.mediaRecorder?.state === 'recording') {
          this.mediaRecorder.stop()
          setTimeout(() => {
            if (this.shouldRun) {
              try { this.mediaRecorder?.start(5000) } catch {}
            }
          }, 100)
        }
      }, 5000)
    } catch (e) {
      console.error('MediaRecorder failed:', e)
    }
  }

  /**
   * Send recorded audio to /api/transcribe (OpenAI Whisper)
   */
  private async sendToWhisper(): Promise<void> {
    if (!this.audioChunks.length) return

    const blob = new Blob(this.audioChunks, { type: 'audio/webm' })
    if (blob.size < 1000) return  // Too small, likely silence

    const formData = new FormData()
    formData.append('audio', blob, 'recording.webm')
    formData.append('language', 'en')

    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) return

      const data = await res.json()
      if (data.text?.trim()) {
        this.onTranscriptCallback?.({
          text: data.text.trim(),
          confidence: data.confidence ?? 0.92,
          source: 'whisper',
          isPartial: false,
          language: data.language,
        })
      }
    } catch (e) {
      // Silently fail — Web Speech is still primary
    }
  }

  /**
   * Check if service is available
   */
  isAvailable(): boolean {
    return !!(
      (typeof window !== 'undefined' &&
        ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) ||
      this.stream
    )
  }

  disconnect() {
    this.stop()
    this.onTranscriptCallback = null
    this.stream = null
  }
}
