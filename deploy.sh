#!/bin/bash

# Git Tree Deployment Script
# This script helps you deploy to various platforms

set -e

echo "🚀 Git Tree Deployment Script"
echo "=============================="
echo ""

# Check if Bun is installed
if ! command -v bun &> /dev/null; then
    echo "❌ Bun is not installed. Please install it first:"
    echo "   curl -fsSL https://bun.sh/install | bash"
    exit 1
fi

echo "✅ Bun is installed: $(bun --version)"
echo ""

# Ask for deployment target
echo "Choose deployment platform:"
echo "1) Railway (Recommended - Easiest)"
echo "2) Render"
echo "3) Fly.io"
echo "4) Docker"
echo "5) Build only (manual deployment)"
echo ""
read -p "Enter choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🚂 Deploying to Railway..."
        echo ""
        
        # Check if railway CLI is installed
        if ! command -v railway &> /dev/null; then
            echo "📦 Installing Railway CLI..."
            npm install -g @railway/cli
        fi
        
        # Login to Railway
        echo "🔐 Logging in to Railway..."
        railway login
        
        # Initialize or create project
        if [ ! -f railway.json ]; then
            railway init
        fi
        
        # Deploy
        echo "🚀 Deploying..."
        railway up --detach
        
        # Open in browser
        echo "🌐 Opening deployment..."
        railway open 2>/dev/null || echo "   Run 'railway open' to view your app"
        
        echo ""
        echo "✅ Deployment complete!"
        echo "⚠️  Don't forget to add GITHUB_TOKEN in Railway dashboard:"
        echo "   1. Go to your project in Railway"
        echo "   2. Click on your environment"
        echo "   3. Add variable: GITHUB_TOKEN=your_token_here"
        echo ""
        ;;
        
    2)
        echo ""
        echo "📄 Deploying to Render..."
        echo ""
        echo "📝 Manual steps required:"
        echo "   1. Go to https://render.com"
        echo "   2. Click 'New +' → 'Web Service'"
        echo "   3. Connect your GitHub repository"
        echo "   4. Use these settings:"
        echo "      - Build Command: curl -fsSL https://bun.sh/install | bash && ~/.bun/bin/bun run build"
        echo "      - Start Command: ~/.bun/bin/bun run start"
        echo "   5. Add environment variable: GITHUB_TOKEN=your_token_here"
        echo ""
        ;;
        
    3)
        echo ""
        echo "🪂 Deploying to Fly.io..."
        echo ""
        
        # Check if fly CLI is installed
        if ! command -v fly &> /dev/null; then
            echo "❌ Fly CLI is not installed."
            echo "   Install it: curl -L https://fly.io/install.sh | sh"
            exit 1
        fi
        
        # Login to Fly
        echo "🔐 Logging in to Fly.io..."
        fly auth login
        
        # Launch or deploy
        if [ ! -f fly.toml ]; then
            echo "🚀 Launching new app..."
            fly launch --no-deploy
        fi
        
        # Set secrets
        read -p "Enter your GITHUB_TOKEN (or press skip): " github_token
        if [ ! -z "$github_token" ] && [ "$github_token" != "skip" ]; then
            fly secrets set GITHUB_TOKEN="$github_token"
        fi
        
        # Deploy
        echo "🚀 Deploying..."
        fly deploy --detach
        
        # Open
        echo "🌐 Opening deployment..."
        fly open
        
        echo ""
        echo "✅ Deployment complete!"
        ;;
        
    4)
        echo ""
        echo "🐳 Building Docker image..."
        echo ""
        
        # Build Docker image
        docker build -t git-tree .
        
        echo ""
        echo "✅ Docker image built successfully!"
        echo ""
        echo "🚀 Run with:"
        echo "   docker run -p 3000:3000 -e GITHUB_TOKEN=your_token git-tree"
        echo ""
        echo "📝 Or use the npm script:"
        echo "   bun run docker:run"
        echo ""
        ;;
        
    5)
        echo ""
        echo "🏗️  Building for production..."
        echo ""
        
        bun run build
        
        echo ""
        echo "✅ Build complete!"
        echo "📁 Output directory: dist/"
        echo ""
        echo "🚀 To run locally:"
        echo "   bun run start"
        echo ""
        ;;
        
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo "🎉 Done!"
