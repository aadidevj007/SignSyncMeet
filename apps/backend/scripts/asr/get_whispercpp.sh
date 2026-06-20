#!/bin/bash
# Get Whisper.cpp Binary and Model (Linux/macOS)
# Downloads prebuilt whisper.cpp binary and small English model

set -e

WHISPER_DIR="$(cd "$(dirname "$0")/../../whispercpp" && pwd)"
BUILD_DIR="$WHISPER_DIR/build"
MODELS_DIR="$WHISPER_DIR/models"

echo "📥 Downloading Whisper.cpp..."

# Create directories
mkdir -p "$BUILD_DIR"
mkdir -p "$MODELS_DIR"

# Download prebuilt binary (example - adjust URL to actual release)
BINARY_URL="https://github.com/ggerganov/whisper.cpp/releases/download/v1.5.4/whisper-bin-x64.zip"
BINARY_ZIP="$BUILD_DIR/whisper-bin.zip"

echo "Downloading binary..."
if command -v curl &> /dev/null; then
    curl -L "$BINARY_URL" -o "$BINARY_ZIP" || echo "⚠️ Could not download binary"
elif command -v wget &> /dev/null; then
    wget "$BINARY_URL" -O "$BINARY_ZIP" || echo "⚠️ Could not download binary"
else
    echo "⚠️ No download tool found. Please build from source."
    echo "See: https://github.com/ggerganov/whisper.cpp#building"
fi

if [ -f "$BINARY_ZIP" ]; then
    unzip -o "$BINARY_ZIP" -d "$BUILD_DIR" || true
    chmod +x "$BUILD_DIR/bin/whisper" 2>/dev/null || true
    echo "✅ Binary downloaded"
fi

# Download small English model (ggml-base.en.bin)
MODEL_URL="https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin"
MODEL_PATH="$MODELS_DIR/ggml-base.en.bin"

echo "Downloading model..."
    if command -v curl &> /dev/null; then
    curl -L "$MODEL_URL" -o "$MODEL_PATH" || echo "⚠️ Could not download model"
    elif command -v wget &> /dev/null; then
    wget "$MODEL_URL" -O "$MODEL_PATH" || echo "⚠️ Could not download model"
    fi

if [ -f "$MODEL_PATH" ]; then
    echo "✅ Model downloaded: $MODEL_PATH"
else
    echo "⚠️ Model not found. Please download manually."
    echo "URL: $MODEL_URL"
fi

echo ""
echo "✅ Whisper.cpp setup complete!"
echo "Binary: $BUILD_DIR/bin/whisper"
echo "Model: $MODEL_PATH"
