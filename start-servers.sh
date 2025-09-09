#!/bin/bash

# Start Video Call Signaling Server
echo "🎥 Starting Signaling Server on port 3001..."
node signaling-server.js &
SIGNALING_PID=$!

# Wait a moment for signaling server to start
sleep 2

# Start Main Application Server
echo "🚀 Starting Main Application Server on port 3000..."
node app.js &
MAIN_PID=$!

echo "✅ Both servers started successfully!"
echo "📊 Signaling Server: http://localhost:3001"
echo "🌐 Main App: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to kill both processes on script exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $SIGNALING_PID 2>/dev/null
    kill $MAIN_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait
