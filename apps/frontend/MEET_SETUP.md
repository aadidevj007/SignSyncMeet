# Meeting Page Setup Guide

## Quick Start

1. **Install dependencies:**
```powershell
pnpm -C apps/frontend install
```

2. **Configure RF Service (Optional):**
   - Create `apps/frontend/.env.local`:
   ```
   NEXT_PUBLIC_SIGNRF_URL=http://127.0.0.1:8001
   ```
   - Leave empty or omit to use Safe-Mode rule-based detection only

3. **Start frontend:**
```powershell
pnpm -C apps/frontend dev
```

4. **Open meeting:**
   - Navigate to `http://localhost:3000/meet/demo` (or any meeting ID)

## Features

- **SIGN→TEXT (Left Rail)**: 
  - Safe-Mode rule-based detection (20 signs) - works immediately
  - Optional Python RF microservice for enhanced accuracy
  - Single-shot gesture emission with stability controls

- **VOICE→TEXT (Right Rail)**:
  - Web Speech API (en-US) with auto-restart
  - Continuous transcription

- **Demo/Health Check**:
  - Click "Run Demo" button to test both rails without devices
  - Injects synthetic sign and voice captions

## Optional: Python RF Service

If you have trained Random Forest models:

1. **Setup Python service:**
```powershell
cd apps/signrf
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. **Convert models:**
   - If you have `.p` files from `sign_rf/train_rf.py`:
   ```powershell
   python tools/convert_pickle_to_joblib.py ..\..\sign_rf\models\alphabets.p models\alphabets.joblib
   python tools/convert_pickle_to_joblib.py ..\..\sign_rf\models\numbers.p models\numbers.joblib
   python tools/convert_pickle_to_joblib.py ..\..\sign_rf\models\words.p models\words.joblib
   ```

3. **Start service:**
```powershell
uvicorn main:app --host 127.0.0.1 --port 8001
```

4. **Verify:**
   - Check `http://127.0.0.1:8001/health`
   - Should return `{"ok": true, "models": ["alphabets", "numbers", "words"]}`

## Tuning Parameters

If signs are too strict/loose, adjust in `apps/frontend/workers/signDetector.worker.ts`:

- `CONF threshold`: Change `>=0.85` to `0.80` (more lenient) or `0.90` (stricter)
- `MIN_HOLD_MS`: `260` → `220` (faster) or `300` (slower)
- `STABLE_VEL_EPS`: `0.022` → `0.028` (more lenient) or `0.018` (stricter)
- `COOLDOWN_MS`: `900` → `800` (faster repeats) or `1200` (slower)

## Troubleshooting

- **Camera not working**: Check browser permissions, ensure HTTPS or localhost
- **Microphone not working**: Check browser permissions, ensure Web Speech API is available
- **RF service not used**: Check `NEXT_PUBLIC_SIGNRF_URL` is set and service is running
- **Captions not appearing**: Check browser console for errors, verify worker is initialized

