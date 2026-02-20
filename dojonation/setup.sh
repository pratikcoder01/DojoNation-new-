#!/bin/bash

# DOJONATION Setup Script
# This script helps you set up the DOJONATION project with Supabase

echo "🥋 DOJONATION - Real Karate Platform Setup"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚙️  Creating environment file..."
    cp .env.example .env.local
    echo "✅ Created .env.local from .env.example"
    echo ""
    echo "🔧 IMPORTANT: Please edit .env.local and add your Supabase credentials:"
    echo "   - VITE_SUPABASE_URL=your_supabase_url_here"
    echo "   - VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here"
    echo ""
    echo "📝 To get these values:"
    echo "   1. Create a new project at https://supabase.com"
    echo "   2. Go to Project Settings > API"
    echo "   3. Copy the Project URL and anon public key"
    echo ""
    echo "⚠️  After adding your credentials, run the database setup:"
    echo "   1. Open your Supabase project"
    echo "   2. Go to the SQL Editor"
    echo "   3. Copy and run the contents of supabase/schema.sql"
    echo "   4. Create a storage bucket named 'training-videos'"
    echo ""
else
    echo "✅ .env.local already exists"
fi

echo ""
echo "🚀 Setup complete! To start the development server:"
echo "   npm run dev"
echo ""
echo "📚 For more information, see README-PRODUCTION.md"
echo ""
echo "🥋 Welcome to DOJONATION!"
