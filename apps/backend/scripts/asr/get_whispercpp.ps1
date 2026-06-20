# Get Whisper.cpp Binary and Model (Windows)
# Downloads prebuilt whisper.cpp binary and small English model

$ErrorActionPreference = "Stop"

$WHISPER_DIR = "$PSScriptRoot/../../whispercpp"
$BUILD_DIR = "$WHISPER_DIR/build"
$MODELS_DIR = "$WHISPER_DIR/models"

Write-Host "📥 Downloading Whisper.cpp for Windows..." -ForegroundColor Cyan

# Create directories
New-Item -ItemType Directory -Force -Path $BUILD_DIR | Out-Null
New-Item -ItemType Directory -Force -Path $MODELS_DIR | Out-Null

# Download prebuilt binary (example - adjust URL to actual release)
$BINARY_URL = "https://github.com/ggerganov/whisper.cpp/releases/download/v1.5.4/whisper-bin-x64.zip"
$BINARY_ZIP = "$BUILD_DIR/whisper-bin.zip"

Write-Host "Downloading binary..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri $BINARY_URL -OutFile $BINARY_ZIP -ErrorAction Stop
    Expand-Archive -Path $BINARY_ZIP -DestinationPath $BUILD_DIR -Force
    Write-Host "✅ Binary downloaded" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Could not download prebuilt binary. Please build from source." -ForegroundColor Yellow
    Write-Host "See: https://github.com/ggerganov/whisper.cpp#building" -ForegroundColor Yellow
}

# Download small English model (ggml-base.en.bin)
$MODEL_URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin"
$MODEL_PATH = "$MODELS_DIR/ggml-base.en.bin"

Write-Host "Downloading model..." -ForegroundColor Yellow
try {
    Invoke-WebRequest -Uri $MODEL_URL -OutFile $MODEL_PATH -ErrorAction Stop
    Write-Host "✅ Model downloaded: $MODEL_PATH" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Could not download model. Please download manually." -ForegroundColor Yellow
    Write-Host "URL: $MODEL_URL" -ForegroundColor Yellow
}

Write-Host "`n✅ Whisper.cpp setup complete!" -ForegroundColor Green
Write-Host "Binary: $BUILD_DIR/bin/Release/whisper.exe" -ForegroundColor Cyan
Write-Host "Model: $MODEL_PATH" -ForegroundColor Cyan
