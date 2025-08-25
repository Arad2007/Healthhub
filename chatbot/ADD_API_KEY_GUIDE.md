# How to Add Your OpenAI API Key

## Step-by-Step Instructions

### 1. Get Your OpenAI API Key
1. Go to: https://platform.openai.com/account/api-keys
2. Sign in to your OpenAI account
3. Click "Create new secret key"
4. Copy the generated API key (starts with "sk-")

### 2. Edit the .env File
Open `chatbot/.env` in a text editor and replace the placeholder with your actual API key:

**Before:**
```
OPENAI_API_KEY=your_openai_api_key_here
```

**After:**
```
OPENAI_API_KEY=sk-your_actual_api_key_here
MONGODB_URI=mongodb://localhost:27017/healthhub-chatbot
PORT=5001
```

### 3. Restart the Server
After saving the .env file, restart the chatbot server:

```bash
# Stop the current server (Ctrl+C in the terminal)
# Then restart:
cd chatbot && node server.js
```

### 4. Test the Connection
Test that everything is working:

```bash
curl -X POST http://localhost:5001/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello, how are you?"}'
```

## Important Notes

- **Keep your API key secure** - never share it or commit it to version control
- **The .env file is in .gitignore** to prevent accidental commits
- **Your API key gives access to your OpenAI account** - protect it like a password

## Troubleshooting

If you still see connection errors:
1. Verify your API key is correct and active
2. Check your OpenAI account has available credits
3. Ensure your internet connection is stable
4. Verify the server is running on port 5001

The chatbot should now work without the "Sorry, I'm having trouble connecting" error message.
