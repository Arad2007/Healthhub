import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

// Override API key from environment variable or fallback to hardcoded key for testing
const apiKey = process.env.GOOGLE_API_KEY || "AIzaSyDiQNaEHiY2u_AacOsuyS0l5ynsqAoyxbk";

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const app = express();
app.use(express.json());
app.use(cors());

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use(express.static(__dirname));

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ reply: "Please provide a message." });
    }

    console.log("Received message:", message);
    console.log("API Key present:", !!process.env.GOOGLE_API_KEY);

    // Generate response using Google AI
    const result = await model.generateContent(message);
    const reply = result.response.text();

    console.log("AI Response generated successfully");
    res.json({ reply });
  } catch (error) {
    console.error("Google AI error details:", {
      message: error.message,
      name: error.name,
      stack: error.stack,
      status: error.status,
      response: error.response?.data
    });

    // Provide more specific error messages
    let errorMessage = "Sorry, I'm having trouble connecting. Please check your internet connection and try again.";

    if (error.message?.includes('API_KEY')) {
      errorMessage = "API key configuration error. Please check your Google API key.";
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      errorMessage = "API quota exceeded. Please try again later.";
    } else if (error.message?.includes('network') || error.message?.includes('timeout')) {
      errorMessage = "Network connection issue. Please check your internet connection.";
    }

    res.status(500).json({ reply: errorMessage });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
