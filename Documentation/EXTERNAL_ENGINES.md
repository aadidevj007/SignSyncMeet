# External Engine Integration

This document describes how SignSync Meet integrates with external sign language recognition engines.

## Devansh-47 Integration

### Attribution

We integrate semantics from the [Devansh-47/Sign-Language-To-Text-and-Speech-Conversion](https://github.com/Devansh-47/Sign-Language-To-Text-and-Speech-Conversion) repository.

**Important**: We do not bundle or copy their codebase. Instead, we implement an **adapter** that maps our MediaPipe hand landmarks to their gesture classification approach.

### Adapter Architecture

The Devansh adapter (`apps/frontend/lib/integrations/devanshAdapter.ts`) provides:

1. **Handshape Classification**: Maps MediaPipe landmarks to handshape states (fist, open, point, V, L, OK, thumbs up)
2. **Gesture Mapping**: Maps handshapes to letters/words using `handshape_mapping.json`
3. **Temporal Smoothing**: Aggregates gestures across frames for stability
4. **Text-to-Speech**: Optional Web Speech Synthesis for recognized text

### Data Flow

```
MediaPipe Hand Landmarks
    ↓
Devansh Adapter
    ↓
Handshape Classification (fist, open, point, V, L, OK, etc.)
    ↓
Temporal Smoothing (8-frame window)
    ↓
Label Mapping (handshape_mapping.json)
    ↓
Caption Output (with confidence)
    ↓
Optional TTS (Web Speech Synthesis)
```

### Mapping Files

- `apps/frontend/public/integrations/devansh/handshape_mapping.json`: Maps handshape states to letters
- `apps/frontend/public/integrations/devansh/phrase_templates.json`: Sequence templates for phrases

### Implementation Details

The adapter computes:
- **Finger angles**: Angles between finger joints
- **Inter-finger distances**: Distances between fingertips
- **Thumb-index pinch**: Distance between thumb and index finger
- **Palm orientation**: Normal vector of the palm

These features are used to classify handshapes, which are then mapped to letters/words using the mapping files.

### Attribution Notice

When using the Devansh engine, the UI displays "Devansh Engine" as the source. The adapter approach ensures we respect the original repository's work while maintaining our own implementation.

## Adding New Engines

To add a new external engine:

1. Create an adapter in `apps/frontend/lib/integrations/`
2. Add engine option to `EngineSwitcher.tsx`
3. Update `MediaPipeSignDetector.tsx` to support the new engine
4. Add mapping files to `apps/frontend/public/integrations/[engine-name]/`
5. Document the integration in this file

## License Considerations

External engines are integrated via adapters that implement compatible semantics. We do not bundle external codebases. Always check the license of external repositories before integration.

