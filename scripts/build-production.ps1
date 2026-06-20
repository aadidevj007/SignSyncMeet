# Production build script for SignSync Meet (Windows)

Write-Host "🚀 Building SignSync Meet for Production..." -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "⚠️  Warning: .env file not found" -ForegroundColor Yellow
    Write-Host "   Creating from env.example..." -ForegroundColor Yellow
    Copy-Item env.example .env
    Write-Host "   Please update .env with your production values" -ForegroundColor Yellow
    Write-Host ""
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
pnpm install --frozen-lockfile

# Build frontend
Write-Host ""
Write-Host "🏗️  Building frontend..." -ForegroundColor Cyan
Set-Location apps/frontend
pnpm build
Set-Location ../..

# Build backend
Write-Host ""
Write-Host "🏗️  Building backend..." -ForegroundColor Cyan
Set-Location apps/backend
pnpm build
Set-Location ../..

Write-Host ""
Write-Host "✅ Production build complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start production servers:" -ForegroundColor Yellow
Write-Host "  pnpm start" -ForegroundColor White
Write-Host ""
Write-Host "Or deploy to:" -ForegroundColor Yellow
Write-Host "  - Frontend: Vercel (apps/frontend)" -ForegroundColor White
Write-Host "  - Backend: Render/Railway (apps/backend)" -ForegroundColor White

