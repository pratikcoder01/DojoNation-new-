@echo off
REM DOJONATION Setup Script for Windows
REM This script helps you set up DOJONATION project with Supabase

echo 🥋 DOJONATION - Real Karate Platform Setup
echo ==========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Install dependencies
echo 📦 Installing dependencies...
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed

REM Check if .env.local exists
if not exist ".env.local" (
    echo ⚙️  Creating environment file...
    copy ".env.example" ".env.local"
    echo ✅ Created .env.local from .env.example
    echo.
    echo 🔧 IMPORTANT: Please edit .env.local and add your Supabase credentials:
    echo    - VITE_SUPABASE_URL=your_supabase_url_here
    echo    - VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
    echo.
    echo 📝 To get these values:
    echo    1. Create a new project at https://supabase.com
    echo    2. Go to Project Settings ^> API
    echo    3. Copy Project URL and anon public key
    echo.
    echo ⚠️  After adding your credentials, run database setup:
    echo    1. Open your Supabase project
    echo    2. Go to SQL Editor
    echo    3. Copy and run contents of supabase\schema.sql
    echo    4. Create a storage bucket named 'training-videos'
    echo.
) else (
    echo ✅ .env.local already exists
)

echo.
echo 🚀 Setup complete! To start development server:
echo    npm run dev
echo.
echo 📚 For more information, see README-PRODUCTION.md
echo.
echo 🥋 Welcome to DOJONATION!
pause
