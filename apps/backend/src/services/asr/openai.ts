/**
 * OpenAI Whisper ASR Service (Fallback stub)
 * Placeholder for OpenAI Whisper API integration
 */

export interface ASRResult {
  text: string
  confidence: number
}

/**
 * Transcribe audio using OpenAI Whisper API
 * TODO: Implement OpenAI API integration
 */
export async function openaiTranscribe(
  audioBase64: string,
  sampleRate: number = 16000
): Promise<ASRResult | null> {
  // Stub implementation
  console.warn('OpenAI Whisper not yet implemented')
  return null
}
