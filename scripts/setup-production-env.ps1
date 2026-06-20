# Setup production environment variables
# This script helps configure .env for production

Write-Host "🔧 Setting up production environment..." -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "Creating .env from env.example..." -ForegroundColor Yellow
    Copy-Item env.example .env
}

Write-Host "Current .env configuration:" -ForegroundColor Cyan
Write-Host ""

# Check OpenAI API key
$envContent = Get-Content .env -Raw
if ($envContent -match "OPENAI_API_KEY=\s*$" -or $envContent -notmatch "OPENAI_API_KEY=") {
    Write-Host "⚠️  OPENAI_API_KEY not set" -ForegroundColor Yellow
    Write-Host "   Get your API key from: https://platform.openai.com/api-keys" -ForegroundColor White
    $apiKey = Read-Host "   Enter your OpenAI API key (press Enter to skip)"
    if ($apiKey) {
        (Get-Content .env) -replace "OPENAI_API_KEY=.*", "OPENAI_API_KEY=$apiKey" | Set-Content .env
        (Get-Content .env) -replace "WHISPER_API_KEY=.*", "WHISPER_API_KEY=$apiKey" | Set-Content .env
        Write-Host "✅ API key saved to .env" -ForegroundColor Green
    }
} else {
    Write-Host "✅ OPENAI_API_KEY is configured" -ForegroundColor Green
}

Write-Host ""
Write-Host "📋 Production Checklist:" -ForegroundColor Cyan
Write-Host "  [ ] OpenAI API key set" -ForegroundColor White
Write-Host "  [ ] MongoDB URI configured" -ForegroundColor White
Write-Host "  [ ] JWT_SECRET set (generate random string)" -ForegroundColor White
Write-Host "  [ ] FRONTEND_URL set to production URL" -ForegroundColor White
Write-Host "  [ ] NEXT_PUBLIC_BACKEND_URL set to production backend URL" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tip: Review and update .env file with all production values" -ForegroundColor Yellow

