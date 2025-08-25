# HealthHub Chatbot API Setup Instructions

## OpenAI API Key Setup

1. **Get your OpenAI API Key:**
   - Go to https://platform.openai.com/account/api-keys
   - Sign in to your OpenAI account
   - Click "Create new secret key"
   - Copy the generated API key

2. **Update the .env file:**
   - Open `chatbot/.env` file
   - Replace `your_openai_api_key_here` with your actual API key:
   ```
   OPENAI_API_KEY=sk-your_actual_api_key_here
   ```

3. **Restart the server:**
   - Stop the current server (Ctrl+C)
   - Start it again: `cd chatbot && npm start` or `cd chatbot && node server.js`

## MongoDB Setup (Optional)

If you want to use MongoDB for conversation logging:

1. **Install MongoDB:**
   - Follow instructions at https://docs.mongodb.com/manual/installation/

2. **Update the .env file:**
   - Modify the `MONGODB_URI` if needed:
   ```
   MONGODB_URI=mongodb://localhost:27017/healthhub-chatbot
   ```

## Testing the Connection

Once the API key is set up, test the chatbot:

1. **Start the server:**
   ```bash
   cd chatbot && node server.js
   ```

2. **Test the API:**
   ```bash
   curl -X POST http://localhost:5001/chat \
     -H "Content-Type: application/json" \
     -d '{"message":"Hello, how are you?"}'
   ```

3. **Access the chatbot interface:**
   - Open `chatbot/chatbot.html` in your web browser
   - Or integrate with your main application

## Troubleshooting

- **Port 5000 conflict:** The server now uses port 5001 by default
- **API key errors:** Make sure your OpenAI API key is valid and has credits
- **Connection issues:** Check your internet connection and firewall settings

## Server Commands

- **Start server:** `cd chatbot && node server.js`
- **Start with custom port:** `cd chatbot && PORT=5001 node server.js`
- **Development mode:** `cd chatbot && npm run dev` (if configured)
