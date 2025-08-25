# HealthHub Medical Chatbot Setup Guide

## 🚀 Quick Start

1. **Install Dependencies:**
   ```bash
   cd chatbot
   npm install
   ```

2. **Set up OpenAI API Key:**
   - Get your API key from https://platform.openai.com/api-keys
   - Edit `chatbot/.env` and replace `your_openai_api_key_here` with your actual key

3. **Start the Server:**
   ```bash
   ./start-chatbot.sh
   ```

4. **Test the Chatbot:**
   - Open `chatbot/chatbot.html` in your browser
   - Start chatting with the medical assistant!

## 📋 Files Created/Updated

### New Files:
- `chat.js` - Frontend chatbot functionality (was missing)
- `chatbot/package.json` - Server dependencies and scripts
- `chatbot/env-setup-instructions.md` - Detailed API key setup instructions
- `start-chatbot.sh` - Automated startup script
- `CHATBOT_SETUP.md` - This setup guide

### Updated Files:
- `chatbot/.env` - Renamed from `a.env` with proper API key placeholder

## 🔧 Manual Setup (Alternative)

If the automated script doesn't work, follow these steps:

### 1. Install Dependencies
```bash
cd chatbot
npm install express cors openai dotenv mongoose
```

### 2. Configure API Key
Edit `chatbot/.env`:
```env
OPENAI_API_KEY=your_actual_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017/healthhub
PORT=5000
```

### 3. Start Server
```bash
cd chatbot
npm start
```

### 4. Access Chatbot
Open `chatbot/chatbot.html` in your web browser.

## 🐛 Troubleshooting

### Common Issues:

1. **"Sorry, I'm having trouble connecting"**
   - Server is not running: Run `./start-chatbot.sh`
   - API key not set: Update `chatbot/.env` with your OpenAI API key
   - Internet connection: Check your network connection

2. **Server won't start**
   - Check if port 5000 is available
   - Verify Node.js and npm are installed: `node --version` and `npm --version`

3. **API Key Errors**
   - Ensure your OpenAI API key is valid and has credits
   - Check the key format: should start with `sk-`

4. **Dependencies Issues**
   - Delete `chatbot/node_modules` and run `npm install` again

## 📞 Support

If you continue to experience issues:
1. Check the browser console for errors (F12 → Console)
2. Check the terminal where the server is running for backend errors
3. Verify your OpenAI account has API access and credits

## 🎯 Features

- ✅ Medical question answering using OpenAI GPT
- ✅ Conversation history
- ✅ Responsive chat interface
- ✅ Error handling for connection issues
- ✅ Easy setup with automated scripts

The chatbot should now work properly once you set up your OpenAI API key and start the server!
