
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the GoogleGenAI with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getStorageAdvice(query: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User wants to store: "${query}". Based on this, suggest the type of storage (Garage, Bedroom, Basement, Attic, Warehouse), estimated size needed (Small, Medium, Large), and important features (Climate Control, CCTV, 24/7 Access). Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedType: { type: Type.STRING },
            suggestedSize: { type: Type.STRING },
            reasoning: { type: Type.STRING },
            recommendedFeatures: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["suggestedType", "suggestedSize", "reasoning", "recommendedFeatures"]
        }
      }
    });
    
    // Accessing .text as a property as per guidelines.
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Advice Error:", error);
    return null;
  }
}

export async function getChatResponse(
  myRole: 'host' | 'seeker',
  participantName: string,
  listingTitle: string,
  userMessage: string,
  conversationHistory: string
) {
  try {
    const systemPrompt = myRole === 'host' 
      ? `You are a potential RENTER named "${participantName}". You are interested in the property "${listingTitle}". You just received a message from the owner. Respond naturally as someone looking for storage space. Be polite but inquisitive about security, access, or size.`
      : `You are the PROPERTY OWNER named "${participantName}". You are hosting "${listingTitle}". You just received an inquiry. Respond helpfully and professionally. Ensure the user feels safe and that their items will be secure.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `${systemPrompt}\n\nUser Message: "${userMessage}"\n\nRecent History:\n${conversationHistory}\n\nRespond with 1-2 concise sentences.`,
      config: {
        temperature: 0.8,
        topK: 40,
        topP: 0.95,
      }
    });
    
    // Accessing .text as a property as per guidelines.
    return response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    return "That sounds good! Let me know if you need any other details.";
  }
}
