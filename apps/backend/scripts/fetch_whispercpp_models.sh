#!/bin/bash
# Download whisper.cpp models
# Models are downloaded from Hugging Face

set -e

echo "Downloading whisper.cpp models..."

WHISPER_DIR="$(cd "$(dirname "$0")/.." && pwd)/whispercpp"
MODELS_DIR="$WHISPER_DIR/models"

mkdir -p "$MODELS_DIR"

# Models to download (base and medium are recommended)
declare -A MODELS=(
    ["ggml-base.bin"]="https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin"
    ["ggml-medium.bin"]="https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.bin"
)

for model_name in "${!MODELS[@]}"; do
    model_path="$MODELS_DIR/$model_name"
    if [ -f "$model_path" ]; then
        echo "Model $model_name already exists, skipping..."
        continue
    fi
    
    echo "Downloading $model_name..."
    if command -v curl &> /dev/null; then
        curl -L "${MODELS[$model_name]}" -o "$model_path"
    elif command -v wget &> /dev/null; then
        wget "${MODELS[$model_name]}" -O "$model_path"
    else
        echo "Error: curl or wget is required to download models"
        exit 1
    fi
    
    if [ $? -eq 0 ]; then
        echo "✅ Downloaded $model_name"
    else
        echo "❌ Failed to download $model_name"
    fi
done

echo ""
echo "Model download complete!"
echo "Set WHISPERCPP_MODEL=$MODELS_DIR/ggml-medium.bin in your .env file"

