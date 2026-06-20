#!/bin/bash
# Run Whisper.cpp HTTP Server (Linux/macOS)
# Starts whisper.cpp server on configured port

set -e

WHISPER_DIR="$(cd "$(dirname "$0")/../../whispercpp" && pwd)"
BUILD_DIR="$WHISPER_DIR/build"
MODELS_DIR="$WHISPER_DIR/models"
BINARY="$BUILD_DIR/bin/whisper"
MODEL="$MODELS_DIR/ggml-base.en.bin"
PORT="${ASR_PORT:-8089}"
HOST="${ASR_HOST:-127.0.0.1}"

echo "🚀 Starting Whisper.cpp server..."

# Check if binary exists
if [ ! -f "$BINARY" ]; then
    echo "❌ Whisper binary not found: $BINARY"
    echo "Run: ./get_whispercpp.sh"
    exit 1
fi

# Check if model exists
if [ ! -f "$MODEL" ]; then
    echo "❌ Model not found: $MODEL"
    echo "Run: ./get_whispercpp.sh"
    exit 1
fi

# Make binary executable
chmod +x "$BINARY" 2>/dev/null || true

# Start server
echo "Server: http://${HOST}:${PORT}"
echo "Model: $MODEL"
echo ""
echo "Press Ctrl+C to stop"
echo ""

"$BINARY" --server --port "$PORT" --host "$HOST" --model "$MODEL" --language en

