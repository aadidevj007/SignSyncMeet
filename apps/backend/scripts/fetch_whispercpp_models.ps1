# Download whisper.cpp models
# Models are downloaded from Hugging Face

Write-Host "Downloading whisper.cpp models..." -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

$whisperDir = Join-Path $PSScriptRoot "..\whispercpp"
$modelsDir = Join-Path $whisperDir "models"

if (-not (Test-Path $modelsDir)) {
    New-Item -ItemType Directory -Path $modelsDir | Out-Null
}

# Models to download (base and medium are recommended)
$models = @(
    @{ Name = "ggml-base.bin"; URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin" },
    @{ Name = "ggml-medium.bin"; URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.bin" }
)

foreach ($model in $models) {
    $modelPath = Join-Path $modelsDir $model.Name
    if (Test-Path $modelPath) {
        Write-Host "Model $($model.Name) already exists, skipping..." -ForegroundColor Yellow
        continue
    }
    
    Write-Host "Downloading $($model.Name)..." -ForegroundColor Cyan
    try {
        Invoke-WebRequest -Uri $model.URL -OutFile $modelPath -UseBasicParsing
        Write-Host "✅ Downloaded $($model.Name)" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to download $($model.Name): $_" -ForegroundColor Red
    }
}

Write-Host "`nModel download complete!" -ForegroundColor Green
Write-Host "Set WHISPERCPP_MODEL=$modelsDir\ggml-medium.bin in your .env file" -ForegroundColor Yellow

