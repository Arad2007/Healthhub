import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

async function testGoogleAPI() {
  try {
    console.log("Testing Google API Key...");
    console.log("API Key present:", !!process.env.GOOGLE_API_KEY);

    if (!process.env.GOOGLE_API_KEY) {
      console.error("❌ GOOGLE_API_KEY not found in environment variables");
      return;
    }

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    console.log("🔄 Making API call...");
    const result = await model.generateContent("Hello, can you respond with just 'API test successful'?");
    const response = await result.response;
    const text = response.text();

    console.log("✅ API call successful!");
    console.log("Response:", text);

  } catch (error) {
    console.error("❌ API call failed:");
    console.error("Error message:", error.message);
    console.error("Error name:", error.name);
    if (error.status) {
      console.error("Status code:", error.status);
    }
    if (error.response?.data) {
      console.error("Response data:", error.response.data);
    }
  }
}

testGoogleAPI();
