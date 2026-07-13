import { GoogleGenAI, Type } from "@google/genai";
import { RESUME_SYSTEM, buildResumeUserPrompt } from "./prompts";
import { AnalysisSchema, type AnalysisResult } from "./schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.NUMBER },
    summary: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    atsFriendly: {
      type: Type.OBJECT,
      properties: {
        pass: { type: Type.BOOLEAN },
        reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["pass", "reasons"],
    },
    suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    rewrites: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { before: { type: Type.STRING }, after: { type: Type.STRING } },
        required: ["before", "after"],
      },
    },
    jobMatch: {
      type: Type.OBJECT,
      nullable: true,
      properties: { score: { type: Type.NUMBER }, verdict: { type: Type.STRING } },
      required: ["score", "verdict"],
    },
  },
  required: [
    "overallScore",
    "summary",
    "strengths",
    "weaknesses",
    "missingKeywords",
    "atsFriendly",
    "suggestions",
    "rewrites",
    "jobMatch",
  ],
};

export async function analyzeResume(resumeText: string, jobDescription?: string): Promise<AnalysisResult> {
  const res = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: buildResumeUserPrompt(resumeText, jobDescription),
    config: {
      systemInstruction: RESUME_SYSTEM,
      temperature: 0.3,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const raw = res.text;
  if (!raw) throw new Error("Empty response from Gemini");

  const parsed = JSON.parse(raw);
  return AnalysisSchema.parse(parsed);
}
