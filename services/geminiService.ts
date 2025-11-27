import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChatMessage, Flashcard } from "../types";

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const chatWithStudyBuddy = async (
  history: ChatMessage[],
  newMessage: string,
  contextFiles: string[]
): Promise<string> => {
  try {
    const systemInstruction = `You are a helpful and knowledgeable AI Study Buddy. 
    Your goal is to help students understand their course materials.
    
    Context from uploaded files:
    ${contextFiles.join('\n\n')}
    
    Keep answers concise, educational, and encouraging. If you don't know something based on the files, use your general knowledge but mention that it's outside the provided context.`;

    const contents = history.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

    // Add new message
    contents.push({
      role: 'user',
      parts: [{ text: newMessage }],
    });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error generating chat response:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};

export const generateFlashcardsFromTopic = async (
  topic: string,
  contextFiles: string[]
): Promise<Omit<Flashcard, 'id' | 'isFlipped'>[]> => {
  try {
    const prompt = `Create 5 study flashcards about "${topic}". 
    Use the following context if relevant:
    ${contextFiles.slice(0, 2000).join('\n')}... (truncated)`; // Truncate to avoid huge prompts if files are large

    const schema: Schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          front: { type: Type.STRING, description: "The question or term on the front of the card" },
          back: { type: Type.STRING, description: "The answer or definition on the back of the card" },
        },
        required: ["front", "back"],
      },
    };

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating flashcards:", error);
    return [];
  }
};
