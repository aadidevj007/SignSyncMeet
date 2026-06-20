# Run Whisper.cpp HTTP Server (Windows)
# Starts whisper.cpp server on configured port

$ErrorActionPreference = "Stop"

$WHISPER_DIR = "$PSScriptRoot/../../whispercpp"
$BUILD_DIR = "$WHISPER_DIR/build"
$MODELS_DIR = "$WHISPER_DIR/models"
$BINARY = "$BUILD_DIR/bin/Release/whisper.exe"
$MODEL = "$MODELS_DIR/ggml-base.en.bin"
$PORT = $env:ASR_PORT ?? "8089"
$HOST = $env:ASR_HOST ?? "127.0.0.1"

Write-Host "🚀 Starting Whisper.cpp server..." -ForegroundColor Cyan

# Check if binary exists
if (-not (Test-Path $BINARY)) {
    Write-Host "❌ Whisper binary not found: $BINARY" -ForegroundColor Red
    Write-Host "Run: .\get_whispercpp.ps1" -ForegroundColor Yellow
    exit 1
}

# Check if model exists
if (-not (Test-Path $MODEL)) {
    Write-Host "❌ Model not found: $MODEL" -ForegroundColor Red
    Write-Host "Run: .\get_whispercpp.ps1" -ForegroundColor Yellow
    exit 1
}

# Start server
Write-Host "Server: http://${HOST}:${PORT}" -ForegroundColor Green
Write-Host "Model: $MODEL" -ForegroundColor Green
Write-Host "`nPress Ctrl+C to stop`n" -ForegroundColor Yellow

& $BINARY --server --port $PORT --host $HOST --model $MODEL --language en

