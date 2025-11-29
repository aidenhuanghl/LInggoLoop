import { GoogleGenAI, Type } from "@google/genai";
import { Chunk, TranslationSource, TranslationFeedback } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Daily Chunks ---

export const fetchDailyChunks = async (topic?: string): Promise<Chunk[]> => {
  const model = "gemini-2.5-flash";
  const prompt = topic 
    ? `Generate 3 useful English idiomatic chunks or phrasal verbs related to the topic: "${topic}".`
    : `Generate 3 useful, high-frequency English idiomatic chunks or phrasal verbs for daily conversation.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: "You are an expert English teacher. Output strict JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            phrase: { type: Type.STRING, description: "The English chunk or idiom" },
            definition: { type: Type.STRING, description: "Meaning in Chinese" },
            exampleSentence: { type: Type.STRING, description: "An example sentence using the chunk" },
            usageContext: { type: Type.STRING, description: "When to use this (e.g., Formal, Casual)" }
          },
          required: ["phrase", "definition", "exampleSentence", "usageContext"]
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as Chunk[];
  }
  throw new Error("Failed to generate chunks");
};

// --- Translation Exercise ---

export const fetchTranslationExercise = async (difficulty: string): Promise<TranslationSource> => {
  const model = "gemini-2.5-flash";
  const prompt = `Generate a high-quality paragraph for English back-translation practice (Chinese -> English).
  
  Target Proficiency Level: ${difficulty} (CEFR Standard).
  
  Requirements:
  1. The content must strictly match the ${difficulty} level in terms of vocabulary and grammar complexity.
  2. Length: 30-60 words.
  3. Context: Daily life, work, or storytelling.
  4. Provide the 'englishOriginal' (natural, native-like English).
  5. Provide the 'chineseSource' (natural Chinese translation of the English).
  
  The user will see the Chinese and try to translate it back to English.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: "You are a specialized language content generator. Output strict JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          topic: { type: Type.STRING },
          englishOriginal: { type: Type.STRING },
          chineseSource: { type: Type.STRING },
          difficulty: { type: Type.STRING }
        },
        required: ["topic", "englishOriginal", "chineseSource", "difficulty"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as TranslationSource;
  }
  throw new Error("Failed to generate translation exercise");
};

export const evaluateTranslation = async (
  source: TranslationSource,
  userTranslation: string
): Promise<TranslationFeedback> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Task: Evaluate the user's back-translation (Chinese -> English) against the original English text.
    
    Target Level: ${source.difficulty}
    Original English (Goal): "${source.englishOriginal}"
    Chinese Source (Prompt): "${source.chineseSource}"
    User Translation: "${userTranslation}"

    Provide a score (0-100), general feedback, specific corrections on grammar/choice of words, and a polished improved version that sounds natural.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: "You are a strict but encouraging English editor. Output strict JSON.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          generalComment: { type: Type.STRING },
          corrections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                segment: { type: Type.STRING, description: "The part of user text that needs improvement" },
                correction: { type: Type.STRING, description: "The suggested correction" },
                reason: { type: Type.STRING, description: "Why this change is needed" }
              }
            }
          },
          improvedVersion: { type: Type.STRING, description: "A native-like version closest to the user's intent but grammatically perfect." }
        },
        required: ["score", "generalComment", "corrections", "improvedVersion"]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as TranslationFeedback;
  }
  throw new Error("Failed to evaluate translation");
};