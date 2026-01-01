
import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem } from "../types";

export const generateMoreNews = async (): Promise<NewsItem[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generer 5 nye humoristiske 'Bygde-nyheter' i samme stil som lokale norske aviser (f.eks. NRK Norge Rundt).",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING, description: "Hvem (f.eks. En bestefar)" },
            origin: { type: Type.STRING, description: "Hvor (f.eks. Fra Lom)" },
            action: { type: Type.STRING, description: "Hva (f.eks. Går på ski på asfalten)" },
            context: { type: Type.STRING, description: "Hvorfor/For hvem (f.eks. for å forberede seg til vinteren)" },
          },
          required: ["subject", "origin", "action", "context"],
        },
      },
    },
  });

  try {
    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as NewsItem[];
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    return [];
  }
};
