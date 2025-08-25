#!/bin/bash

# HealthHub Chatbot Server Startup Script
echo "Starting HealthHub Chatbot Server..."

# Check if port 5001 is available
if lsof -Pi :5001 -sTCP:LISTEN -t >/dev/null ; then
    echo "Port 5001 is already in use. Trying to kill existing process..."
    lsof -ti:5001 | xargs kill -9 2>/dev/null
    sleep 2
fi

# Check if .env file exists and has API key configured
if [ ! -f .env ]; then
    echo "Error: .env file not found. Please create one with your OpenAI API key."
    echo "See API_SETUP_INSTRUCTIONS.md for details."
    exit 1
fi

# Check if API key is configured
if grep -q "your_openai_api_key_here" .env; then
    echo "Error: Please update your OpenAI API key in the .env file."
    echo "See API_SETUP_INSTRUCTIONS.md for details."
    exit 1
fi

echo "Starting server on port 5001..."
node server.js
