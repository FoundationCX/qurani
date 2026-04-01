import { Surah, Ayah } from "../types";
import { GoogleGenAI } from "@google/genai";

const QURAN_API_BASE = "https://api.alquran.cloud/v1";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function fetchSurahs(): Promise<{ number: number; name: string; englishName: string }[]> {
  const response = await fetch(`${QURAN_API_BASE}/surah`);
  const data = await response.json();
  return data.data;
}

export async function fetchSurah(number: number): Promise<Surah> {
  const response = await fetch(`${QURAN_API_BASE}/surah/${number}/quran-uthmani`);
  const data = await response.json();
  return data.data;
}

export async function fetchAyah(id: string): Promise<Ayah & { surah: { name: string; englishName: string } }> {
  const response = await fetch(`${QURAN_API_BASE}/ayah/${id}/quran-uthmani`);
  const data = await response.json();
  return data.data;
}

export interface RootDiscoveryResult {
  root: string;
  meaning: string;
  verses: {
    ayahId: string;
    text: string;
    surahName: string;
    explanation: string;
  }[];
}

export async function discoverRootWithAI(word: string, contextAyah: string): Promise<RootDiscoveryResult | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the Arabic word "${word}" from the Quranic context of Ayah "${contextAyah}". 
      1. Identify its 3-letter linguistic root (Jidhr).
      2. Provide a brief "Zen/Consciousness" meaning of this root (Tazkiya perspective).
      3. Find 3-5 other significant verses in the Quran that share this same root.
      Return the result in JSON format with the following structure:
      {
        "root": "the 3-letter root",
        "meaning": "brief consciousness meaning",
        "verses": [
          {
            "ayahId": "Surah:Ayah number",
            "text": "Arabic text of the verse",
            "surahName": "Name of the Surah in Arabic",
            "explanation": "How this verse adds to the understanding of the root's universal law"
          }
        ]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Root Discovery failed:", error);
    return null;
  }
}
