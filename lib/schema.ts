import { z } from "zod";

export const AnalysisSchema = z.object({
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  atsFriendly: z.object({ pass: z.boolean(), reasons: z.array(z.string()) }),
  suggestions: z.array(z.string()),
  rewrites: z.array(z.object({ before: z.string(), after: z.string() })),
  jobMatch: z.object({ score: z.number(), verdict: z.string() }).nullable(),
});

export type AnalysisResult = z.infer<typeof AnalysisSchema>;
