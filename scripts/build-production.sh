#!/bin/bash
# Production build script for SignSync Meet

set -e

echo "🚀 Building SignSync Meet for Production..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found"
    echo "   Creating from env.example..."
    cp env.example .env
    echo "   Please update .env with your production values"
    echo ""
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install --frozen-lockfile

# Build frontend
echo ""
echo "🏗️  Building frontend..."
cd apps/frontend
pnpm build
cd ../..

# Build backend
echo ""
echo "🏗️  Building backend..."
cd apps/backend
pnpm build
cd ../..

echo ""
echo "✅ Production build complete!"
echo ""
echo "To start production servers:"
echo "  pnpm start"
echo ""
echo "Or deploy to:"
echo "  - Frontend: Vercel (apps/frontend)"
echo "  - Backend: Render/Railway (apps/backend)"

