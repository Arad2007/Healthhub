import express from "express";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => {
  console.log("Connected to MongoDB");
}).catch((error) => {
  console.error("MongoDB connection error:", error);
});

// Define a schema and model for conversation logs
const conversationSchema = new mongoose.Schema({
  message: String,
  reply: String,
  timestamp: { type: Date, default: Date.now },
});

const Conversation = mongoose.model("Conversation", conversationSchema);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Add your OpenAI API Key in .env
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    // Query OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // Change to "gpt-4" if available
      messages: [{ role: "user", content: message }],
    });

    const reply = response.choices[0].message.content;

    // Save conversation to database
    const conversation = new Conversation({ message, reply });
    await conversation.save();

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
