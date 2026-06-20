# Getting Started with SignSync Meet

This guide will help you set up and run SignSync Meet locally.

## Prerequisites

- Node.js 18+ and pnpm
- Python 3.9+ (for ML training/scripts)
- FFmpeg (for audio conversion)
- Git

## Frontend Setup

```bash
cd apps/frontend
pnpm install
pnpm dev
```

Visit `https://localhost:3000` (or `http://localhost:3000` if HTTPS is not configured).

**Important**: Modern browsers require HTTPS (or localhost) for `getUserMedia` (microphone/camera access). If you see a permission error, ensure you're using HTTPS or localhost.

### Allow Microphone & Camera

On first load, the browser will prompt for microphone and camera permissions. Click "Allow" in the browser prompt, or:

- **Chrome/Edge**: Click the lock icon (🔒) in the address bar → Site settings → Allow Microphone & Camera
- **Firefox**: Click the lock icon → Connection secure → More information → Permissions → Allow
- **Safari**: Safari → Settings → Websites → Microphone/Camera → Allow

### TFJS Model

The sign recognition engine requires a TFJS model at:
```
apps/frontend/public/models/tfjs_landmark_model/sign_detector/model.json
```

If the model is missing, the app will automatically use Template/DTW matching (A–Z + 50 phrases) which works immediately without a model.

## Backend Setup

```bash
cd apps/backend
pnpm install
```

### Environment Variables

Create a `.env` file in `apps/backend`:

```env
FRONTEND_ORIGIN=http://localhost:3000
NODE_ENV=development

# ASR Backend (choose one)
ASR_BACKEND=whispercpp  # or openai, faster-whisper

# Option 1: whisper.cpp (local, offline)
WHISPERCPP_BIN=apps/backend/whispercpp/build/bin/Release/whisper.exe  # Windows
# WHISPERCPP_BIN=apps/backend/whispercpp/build/bin/whisper  # Linux/macOS
WHISPERCPP_MODEL=apps/backend/whispercpp/models/ggml-medium.bin

# Option 2: OpenAI Whisper (cloud)
OPENAI_API_KEY=sk-...

# Option 3: faster-whisper (Python)
# Requires: pip install faster-whisper
```

### Building whisper.cpp (Optional, for local ASR)

#### Windows

```powershell
cd apps/backend
powershell -ExecutionPolicy Bypass -File .\scripts\build_whispercpp.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\fetch_whispercpp_models.ps1
```

#### Linux/macOS

```bash
cd apps/backend
bash scripts/build_whispercpp.sh
bash scripts/fetch_whispercpp_models.sh
```

### Starting the Backend

```bash
pnpm build
pnpm start
```

The backend will run on `http://localhost:5000` (or your configured port).

## Engine Selection

In the meeting page, use the **Engine Switcher** (top-right) to choose:

1. **TFJS Fast**: Neural network model (requires `model.json`)
2. **Template/DTW**: A–Z + 50 phrases (works immediately)
3. **Devansh Engine**: Rule-based gesture classifier

The Template/DTW engine works out of the box and provides immediate sign recognition for:
- Letters A–Z
- Numbers 0–9
- Common words (hello, yes, no, thank you, please, etc.)
- Basic sentences (My name is, I love you, etc.)

## HTTPS & Permissions

### Local Development

For local development, you can use:
- `http://localhost:3000` (works in most browsers)
- `https://localhost:3000` (requires SSL certificate setup)

### Production

Deploy to a domain with a valid SSL certificate (Vercel, Netlify, Render automatically provide this).

### Iframe Embedding

If embedding the app in an iframe, ensure the iframe tag includes:
```html
<iframe src="https://your-meet-app.com" allow="camera;microphone"></iframe>
```

## Troubleshooting

See [VOICE_SIGN_TROUBLESHOOTING.md](./VOICE_SIGN_TROUBLESHOOTING.md) for common issues.

## Next Steps

- Train your own TFJS model (see `ml/training/`)
- Add more templates (see `scripts/generate_synthetic_templates.py`)
- Customize the UI (see `apps/frontend/styles/meet.css`)

