import { GoogleGenAI } from "@google/genai";
import { SearchRequest, GroundingChunk } from "../types";

const apiKey = process.env.API_KEY;

// Initialize the client
// Note: In a real production app, you might want to lazy load this or handle missing keys gracefully in UI
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const fetchWeather = async (request: SearchRequest): Promise<{ text: string; groundingChunks: GroundingChunk[] }> => {
  if (!ai) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  const modelId = "gemini-2.5-flash";
  
  // Construct a prompt that forces a specific format which we can render nicely as Markdown
  const basePrompt = `
    You are a professional weather forecaster app. 
    I need the current weather and a 5-day forecast for: ${request.query}.
    
    Please format the response using Markdown.
    1. Start with a large header for the location name.
    2. Show the "Current Conditions" with bullet points for Temperature, Humidity, Wind, and Description. Use emojis.
    3. Show a "5-Day Forecast" table with columns: Date, Day, Condition (Emoji), Temp High/Low.
    4. End with a brief "Weather Summary" paragraph advising on what to wear or watch out for.
    
    Do not add conversational filler before or after the report.
  `;

  const tools: any[] = [{ googleSearch: {} }];
  
  // We can't use googleMaps tool *with* googleSearch easily in one go for this specific text output, 
  // so we stick to googleSearch for the most up-to-date forecast data.

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: basePrompt,
      config: {
        tools: tools,
        // We do NOT set responseMimeType or responseSchema when using googleSearch tool
      },
    });

    const text = response.text || "No weather data available.";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { text, groundingChunks };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to fetch weather data.");
  }
};