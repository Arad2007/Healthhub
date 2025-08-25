#!/bin/bash

# HealthHub Chatbot Startup Script
echo "🚀 Starting HealthHub Medical Chatbot..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Navigate to chatbot directory
cd chatbot

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed successfully"
fi

# Check if .env file exists and has API key
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Please create it with your OpenAI API key."
    echo "📋 See chatbot/env-setup-instructions.md for setup instructions"
    exit 1
fi

# Check if API key is set (basic check)
if grep -q "OPENAI_API_KEY=your_openai_api_key_here" .env; then
    echo "⚠️  Please update your OpenAI API key in chatbot/.env file"
    echo "📋 See chatbot/env-setup-instructions.md for setup instructions"
    exit 1
fi

echo "✅ Starting chatbot server on http://localhost:5000"
echo "📋 Open chatbot/chatbot.html in your browser to test the chatbot"
echo "🛑 Press Ctrl+C to stop the server"

# Start the server
npm start
