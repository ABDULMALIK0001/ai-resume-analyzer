import { NextResponse } from "next/server";
import { extractPdfText } from "@/lib/pdf";
import { analyzeResume } from "@/lib/gemini";

export const runtime = "nodejs"; // pdf-parse needs Node's Buffer/fs, not Edge
export const maxDuration = 30;

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("analyze error: GEMINI_API_KEY is not set");
      return NextResponse.json({ error: "Server is not configured yet. Please try again later." }, { status: 500 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const jd = (form.get("jobDescription") as string) || undefined;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Please upload a PDF file" }, { status: 400 });
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { text } = await extractPdfText(buffer);

    if (text.length < 100) {
      return NextResponse.json(
        { error: "Couldn't read text from this PDF — is it a scanned image? Try a text-based PDF instead." },
        { status: 422 }
      );
    }

    const result = await analyzeResume(text, jd);
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("analyze error:", err);

    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();
    if (
      message.includes("429") ||
      message.includes("503") ||
      lower.includes("rate") ||
      lower.includes("unavailable") ||
      lower.includes("high demand") ||
      lower.includes("overloaded")
    ) {
      return NextResponse.json({ error: "The AI is busy right now — please try again in a moment." }, { status: 429 });
    }

    return NextResponse.json({ error: "Analysis failed, please try again." }, { status: 500 });
  }
}
