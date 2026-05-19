import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Issue } from "../db.js";

export type ReviewResult = {
  summary: string;
  score: number;
  issues: Issue[];
};

const SYSTEM_PROMPT = `You are a senior code reviewer. Review the provided diff and respond with STRICT JSON only, no prose, matching this schema:
{
  "summary": "2-4 sentence overall assessment",
  "score": 0-100 integer (overall code quality of THIS diff),
  "issues": [
    { "severity": "low" | "medium" | "high", "file": "path", "line": number, "message": "specific actionable feedback" }
  ]
}
Focus on: correctness, security, performance, readability. Skip nitpicks. Max 8 issues.`;

export async function reviewDiff(diff: string): Promise<ReviewResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const prompt = `${SYSTEM_PROMPT}\n\n--- DIFF ---\n${diff.slice(0, 60000)}`;
  const res = await model.generateContent(prompt);
  const text = res.response.text();
  const parsed = JSON.parse(text) as ReviewResult;

  return {
    summary: String(parsed.summary ?? ""),
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    issues: Array.isArray(parsed.issues) ? parsed.issues.slice(0, 8) : [],
  };
}
