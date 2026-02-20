#!/bin/bash

# DOJONATION Production Deployment Script
# This script prepares and builds DOJONATION for production deployment

set -e

echo "🚀 DOJONATION Production Deployment"
echo "=================================="

# Check environment
if [ ! -f ".env.production" ]; then
    echo "❌ Error: .env.production not found"
    echo "Please copy .env.production.example to .env.production and configure"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --only=production

# Run type checking
echo "🔍 Running type checking..."
npm run type-check

# Run linting
echo "🧹 Running linting..."
npm run lint

# Build for production
echo "🏗️ Building for production..."
npm run build

# Check build output
if [ ! -d "dist" ]; then
    echo "❌ Error: Build failed - dist directory not found"
    exit 1
fi

# Run production tests
echo "🧪 Running production tests..."
npm run test:prod

# Generate build info
echo "📊 Generating build info..."
node -e "
const fs = require('fs');
const path = require('path');
const packageJson = require('./package.json');

const buildInfo = {
  version: packageJson.version,
  buildTime: new Date().toISOString(),
  nodeVersion: process.version,
  platform: process.platform,
  buildSize: fs.statSync('dist').size,
  files: fs.readdirSync('dist').length
};

fs.writeFileSync('dist/build-info.json', JSON.stringify(buildInfo, null, 2));
console.log('✅ Build info generated');
"

echo "✅ Production build completed successfully!"
echo "📁 Build artifacts in ./dist/"
echo "🚀 Ready for deployment!"

# Optional: Deploy to staging (uncomment if needed)
# echo "🚀 Deploying to staging..."
# npm run deploy:staging
