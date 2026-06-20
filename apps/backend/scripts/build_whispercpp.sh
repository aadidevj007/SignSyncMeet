#!/bin/bash
# Build whisper.cpp for Linux/macOS
# Requires: CMake, make, C++ compiler

set -e

echo "Building whisper.cpp for Linux/macOS..." 

WHISPER_DIR="$(cd "$(dirname "$0")/.." && pwd)/whispercpp"

# Check if whisper.cpp directory exists
if [ ! -d "$WHISPER_DIR" ]; then
    echo "Cloning whisper.cpp repository..."
    git submodule add https://github.com/ggml-org/whisper.cpp.git "$WHISPER_DIR" || \
    git clone https://github.com/ggml-org/whisper.cpp.git "$WHISPER_DIR"
fi

cd "$WHISPER_DIR"

# Create build directory
mkdir -p build
cd build

# Configure with CMake
echo "Configuring with CMake..."
cmake .. -DCMAKE_BUILD_TYPE=Release
if [ $? -ne 0 ]; then
    echo "CMake configuration failed. Make sure CMake is installed."
    exit 1
fi

# Build
echo "Building whisper.cpp..."
make -j$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 4)
if [ $? -ne 0 ]; then
    echo "Build failed."
    exit 1
fi

cd "$(dirname "$0")/.."

EXE_PATH="$WHISPER_DIR/build/bin/whisper"
if [ -f "$EXE_PATH" ]; then
    echo "✅ Build successful! Executable: $EXE_PATH"
    echo "Set WHISPERCPP_BIN=$EXE_PATH in your .env file"
else
    echo "⚠️ Build completed but executable not found at expected path."
fi

