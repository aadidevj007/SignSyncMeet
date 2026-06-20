# ASR Backends Documentation

This document describes the available Automatic Speech Recognition (ASR) backends and how to configure them.

## Available Backends

### 1. whisper.cpp (Local, Offline)

**Best for**: Privacy-first, offline operation, self-hosted deployments

**Setup**:
1. Download whisper.cpp binary and model:
   ```powershell
   # Windows
   powershell -ExecutionPolicy Bypass -File apps/backend/scripts/asr/get_whispercpp.ps1
   
   # Linux/macOS
   bash apps/backend/scripts/asr/get_whispercpp.sh
   ```

2. Configure `.env`:
   ```env
   ASR_ENGINE=whispercpp
   WHISPERCPP_BIN=apps/backend/whispercpp/bin/whisper.exe
   WHISPERCPP_MODEL=apps/backend/whispercpp/models/ggml-base.en.bin
   ```

**Pros**:
- ✅ Completely offline
- ✅ No API costs
- ✅ Privacy-preserving
- ✅ Fast inference

**Cons**:
- ❌ Requires local binary and model files
- ❌ Model files can be large (100MB+)
- ❌ Setup complexity

**Models Available**:
- `ggml-tiny.en.bin` (~75MB) - Fastest, lower accuracy
- `ggml-base.en.bin` (~142MB) - Balanced
- `ggml-small.en.bin` (~466MB) - Better accuracy
- `ggml-medium.en.bin` (~1.5GB) - Best accuracy

### 2. WhisperLive (WebSocket Streaming)

**Best for**: Real-time streaming, low latency requirements

**Setup**:
1. Run WhisperLive server (see: https://github.com/collabora/WhisperLive)
2. Configure `.env`:
   ```env
   ASR_ENGINE=whisperlive
   ASR_WS_URL=wss://your-whisperlive-host:2700/transcribe
   ```

**Pros**:
- ✅ Real-time streaming
- ✅ Low latency
- ✅ WebSocket-based

**Cons**:
- ❌ Requires separate server setup
- ❌ More complex deployment

### 3. OpenAI Whisper (Cloud)

**Best for**: Easiest setup, best accuracy, multi-language support

**Setup**:
1. Get OpenAI API key from https://platform.openai.com
2. Configure `.env`:
   ```env
   ASR_ENGINE=openai
   OPENAI_API_KEY=sk-your-key-here
   ```

**Pros**:
- ✅ Easiest setup
- ✅ Best accuracy
- ✅ Multi-language support
- ✅ No local files needed

**Cons**:
- ❌ Requires internet connection
- ❌ API costs ($0.006 per minute)
- ❌ Privacy concerns (audio sent to OpenAI)

## Frontend Configuration

The frontend automatically detects the ASR engine from environment variables:

```env
NEXT_PUBLIC_ASR_ENGINE=whispercpp  # or whisperlive, openai
NEXT_PUBLIC_ASR_HOST=127.0.0.1
NEXT_PUBLIC_ASR_PORT=8089
NEXT_PUBLIC_ASR_WS_URL=wss://your-host:2700/transcribe
```

## Backend Endpoints

### POST /api/asr/chunk

Process a single audio chunk (non-streaming).

**Request**:
```json
{
  "audio": "base64-encoded-audio",
  "audioMimeType": "audio/webm",
  "lang": "en",
  "engine": "whispercpp"  // optional, uses ASR_ENGINE if not provided
}
```

**Response**:
```json
{
  "text": "transcribed text",
  "confidence": 0.92,
  "lang": "en",
  "source": "whispercpp"
}
```

### GET /api/health/mic

Check microphone permission hints and ASR availability.

**Response**:
```json
{
  "secure": true,
  "message": "HTTPS or localhost detected",
  "asrEngine": "whispercpp",
  "asrAvailable": {
    "whispercpp": true,
    "whisperlive": false,
    "openai": true
  }
}
```

## Troubleshooting

### whisper.cpp not found

- Ensure `WHISPERCPP_BIN` points to the correct binary path
- Run the download script: `apps/backend/scripts/asr/get_whispercpp.ps1` (Windows) or `.sh` (Linux/macOS)
- Check file permissions (executable on Linux/macOS)

### Model file missing

- Download model: The script downloads `ggml-base.en.bin` by default
- For other models, download from: https://huggingface.co/ggerganov/whisper.cpp
- Set `WHISPERCPP_MODEL` to the model path

### OpenAI API errors

- Verify `OPENAI_API_KEY` is set correctly
- Check API key has sufficient credits
- Ensure network can reach `api.openai.com`

### WhisperLive connection failed

- Verify WhisperLive server is running
- Check `ASR_WS_URL` is correct (wss:// for secure, ws:// for insecure)
- Ensure WebSocket port is accessible
- Check firewall rules

## Performance Comparison

| Backend | Latency | Accuracy | Setup | Cost |
|---------|---------|----------|-------|------|
| whisper.cpp | ~500ms | Good | Medium | Free |
| WhisperLive | ~200ms | Good | Hard | Free |
| OpenAI | ~1-2s | Excellent | Easy | $0.006/min |

## Recommendations

- **Development**: Use OpenAI (easiest setup)
- **Production (Privacy)**: Use whisper.cpp (offline, private)
- **Production (Real-time)**: Use WhisperLive (lowest latency)
- **Fallback**: Configure multiple engines, fallback automatically

