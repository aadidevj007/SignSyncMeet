# Sign Language Detection Integration

This document describes the sign language detection system, including the Devansh-47 integration and TFJS model setup.

## Architecture

The sign detection system uses a **multi-tier pipeline**:

1. **Client-side (Fast Path)**:
   - MediaPipe Hand Landmarker extracts 21-point hand landmarks
   - TFJS model (in Web Worker) processes landmarks
   - Template/DTW matching for A-Z and common phrases
   - Devansh-47 adapter for rule-based gesture classification

2. **Server-side (Optional Verification)**:
   - Heavy models (Video-Swin, PoseFormerV2) for complex signs
   - Endpoint: `POST /api/sign/verify`

## Devansh-47 Integration

**Repository**: https://github.com/Devansh-47/Sign-Language-To-Text-and-Speech-Conversion

**Approach**: We implement an **adapter** that maps MediaPipe landmarks to Devansh's gesture semantics without bundling their codebase.

### Adapter Components

- **`apps/frontend/lib/integrations/devanshAdapter.ts`**: Core adapter logic
- **`apps/frontend/public/integrations/devansh/handshape_mapping.json`**: Handshape → letter mapping
- **`apps/frontend/public/integrations/devansh/phrase_templates.json`**: Phrase sequence templates

### How It Works

1. **Handshape Classification**:
   - Computes finger angles, inter-finger distances, thumb-index pinch
   - Classifies into handshape states: `fist`, `open`, `point`, `V`, `L`, `OK`, `thumbs_up`

2. **Temporal Smoothing**:
   - 8-frame sliding window
   - Requires 5+ stable frames before emitting

3. **Label Mapping**:
   - Maps handshape to letters/words using `handshape_mapping.json`
   - Supports both left and right hands

4. **Text-to-Speech** (Optional):
   - Uses Web Speech Synthesis API
   - Toggle in EngineSwitcher component

## TFJS Model Setup

### Model Location

```
apps/frontend/public/models/tfjs_landmark_model/sign_detector/
├── model.json          # Model architecture
├── weights.bin         # Model weights
└── class_names.json    # Class labels (optional)
```

### Model Requirements

- **Input**: `[1, 32, 126]` (batch, frames, features)
- **Features**: 126 (2 hands × 21 landmarks × 3 coordinates)
- **Output**: `[num_classes]` (softmax probabilities)
- **Size**: < 10MB recommended for browser

### Training Your Own Model

1. **Prepare Data**:
   ```bash
   python scripts/preprocess_extract_frames_and_landmarks.py
   ```

2. **Train Model**:
   ```bash
   cd ml/training
   python train_landmark_tf.py --data-dir ../../data/processed --epochs 50
   ```

3. **Convert to TFJS**:
   ```bash
   cd ../../models
   ./convert_tf_to_tfjs.sh
   ```

4. **Copy to Frontend**:
   ```bash
   cp -r models/landmark_model/tfjs_model/* apps/frontend/public/models/tfjs_landmark_model/sign_detector/
   ```

## Web Worker Integration

Sign detection runs in a **Web Worker** to keep the main thread responsive:

- **Worker**: `apps/frontend/workers/signDetector.worker.ts`
- **Client**: `apps/frontend/lib/signWorkerClient.ts`

### Worker Communication

**Initialize**:
```typescript
worker.postMessage({
  type: 'init',
  payload: {
    modelPath: '/models/tfjs_landmark_model/sign_detector/model.json'
  }
})
```

**Process Frame**:
```typescript
worker.postMessage({
  type: 'process',
  payload: {
    imageData: imageData,  // Optional: for MediaPipe
    landmarks: landmarks   // Optional: pre-extracted landmarks
  }
})
```

**Result**:
```typescript
{
  type: 'result',
  payload: {
    text: 'Hello',
    label: 'Hello',
    confidence: 0.92,
    source: 'devansh47-tfjs',
    timestamp: 1234567890
  }
}
```

## Template Matching (Fallback)

When TFJS model is missing, the system falls back to **template matching**:

- **Alphabets**: A-Z (static handshapes)
- **Words**: Common words (hello, yes, no, thank you, etc.)
- **Sentences**: Basic phrases (My name is, I love you, etc.)

Templates are in:
- `apps/frontend/public/models/templates/alphabets.json`
- `apps/frontend/public/models/templates/words.json`
- `apps/frontend/public/models/templates/sentences.json`

### Generating Templates

```bash
python scripts/generate_synthetic_templates.py
```

## Server Verification (Optional)

The `/api/sign/verify` endpoint is a **stub** for server-side verification:

**Current Status**: Returns 501 (Not Implemented)

**To Implement**:
1. Train or download server-side model (Video-Swin, PoseFormerV2)
2. Convert to ONNX or keep as PyTorch
3. Integrate inference in `apps/backend/src/routes/sign.ts`
4. Return `{ text, confidence, source: 'server' }`

**Example Integration** (ONNX):
```typescript
import * as ort from 'onnxruntime-node'

const session = await ort.InferenceSession.create(modelPath)
const results = await session.run(feeds)
// Process results and return
```

## Engine Selection

Users can switch between engines at runtime:

1. **TFJS Fast**: Neural network model (requires model.json)
2. **Template/DTW**: A-Z + 50 phrases (works immediately)
3. **Devansh Engine**: Rule-based gesture classifier

Selection is persisted in `localStorage` and passed to `MediaPipeSignDetector`.

## Performance

- **TFJS (Worker)**: ~30 FPS, ~50ms latency
- **Template Matching**: ~60 FPS, ~10ms latency
- **Devansh Adapter**: ~30 FPS, ~30ms latency
- **Server Verification**: ~500ms-2s latency (network dependent)

## Troubleshooting

### Model not loading

- Check `model.json` exists at expected path
- Verify `weights.bin` is accessible
- Check browser console for 404 errors
- Ensure CORS allows model files

### Worker not starting

- Check browser supports Web Workers
- Verify worker file path is correct
- Check for CSP (Content Security Policy) blocking worker

### Low accuracy

- Train model on more diverse data
- Adjust confidence thresholds
- Add more templates
- Use server verification for complex signs

### Performance issues

- Reduce model size
- Lower frame rate (15 FPS instead of 30)
- Use template matching for simple signs
- Disable server verification if not needed

