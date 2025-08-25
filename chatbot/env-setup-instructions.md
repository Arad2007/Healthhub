# OpenAI API Key Setup Instructions

## Step 1: Get Your OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Sign in to your OpenAI account
3. Click "Create new secret key"
4. Copy the API key (it will look like `sk-...`)

## Step 2: Update the .env File
Edit the `chatbot/.env` file and replace the placeholder with your actual API key:

```env
OPENAI_API_KEY=your_actual_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017/healthhub
PORT=5000
```

## Step 3: Install Dependencies
Make sure you have the required packages installed:

```bash
cd chatbot
npm install express cors openai dotenv mongoose
```

## Step 4: Start the Server
```bash
cd chatbot
npm start
```

## Step 5: Test the Chatbot
Open `chatbot/chatbot.html` in your browser and test the chatbot functionality.

## Troubleshooting:
- Make sure MongoDB is running if you're using it
- Check that the API key is correctly formatted
- Ensure the server is running on port 5000
- Verify your internet connection
