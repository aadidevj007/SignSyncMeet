/**
 * POST /api/transcribe
 * Transcribes audio using OpenAI Whisper API
 * Expects multipart/form-data with 'audio' file field
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audio = formData.get('audio') as File | null
    const language = (formData.get('language') as string) || 'en'

    if (!audio || audio.size === 0) {
      return NextResponse.json({ error: 'No audio provided' }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'OpenAI API key not configured' }, { status: 500 })
    }

    // Send to OpenAI Whisper
    const openAIForm = new FormData()
    openAIForm.append('file', audio, 'audio.webm')
    openAIForm.append('model', 'whisper-1')
    openAIForm.append('language', language)
    openAIForm.append('response_format', 'verbose_json')
    openAIForm.append('temperature', '0')

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: openAIForm,
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('OpenAI Whisper error:', err)
      return NextResponse.json({ error: 'Transcription failed' }, { status: response.status })
    }

    const data = await response.json()

    return NextResponse.json({
      text: data.text || '',
      language: data.language || language,
      confidence: 0.95,
      segments: data.segments || [],
    })
  } catch (error: any) {
    console.error('Transcription API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
