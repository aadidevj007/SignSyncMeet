# Build whisper.cpp for Windows
# Requires: Visual Studio 2019+ with C++ tools, CMake

Write-Host "Building whisper.cpp for Windows..." -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

# Check if whisper.cpp directory exists
$whisperDir = Join-Path $PSScriptRoot "..\whispercpp"
if (-not (Test-Path $whisperDir)) {
    Write-Host "Cloning whisper.cpp repository..." -ForegroundColor Yellow
    git submodule add https://github.com/ggml-org/whisper.cpp.git $whisperDir
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to clone whisper.cpp. Trying direct clone..." -ForegroundColor Yellow
        git clone https://github.com/ggml-org/whisper.cpp.git $whisperDir
    }
}

Push-Location $whisperDir

# Create build directory
$buildDir = "build"
if (-not (Test-Path $buildDir)) {
    New-Item -ItemType Directory -Path $buildDir | Out-Null
}

Push-Location $buildDir

# Configure with CMake
Write-Host "Configuring with CMake..." -ForegroundColor Cyan
cmake .. -A x64 -DCMAKE_BUILD_TYPE=Release
if ($LASTEXITCODE -ne 0) {
    Write-Host "CMake configuration failed. Make sure CMake and Visual Studio C++ tools are installed." -ForegroundColor Red
    Pop-Location
    Pop-Location
    exit 1
}

# Build
Write-Host "Building whisper.cpp..." -ForegroundColor Cyan
cmake --build . --config Release
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed." -ForegroundColor Red
    Pop-Location
    Pop-Location
    exit 1
}

Pop-Location
Pop-Location

$exePath = Join-Path $whisperDir "build\bin\Release\whisper.exe"
if (Test-Path $exePath) {
    Write-Host "✅ Build successful! Executable: $exePath" -ForegroundColor Green
    Write-Host "Set WHISPERCPP_BIN=$exePath in your .env file" -ForegroundColor Yellow
} else {
    Write-Host "⚠️ Build completed but executable not found at expected path." -ForegroundColor Yellow
}

