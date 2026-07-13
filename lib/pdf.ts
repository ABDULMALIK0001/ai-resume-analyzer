import path from "path";
import { pathToFileURL } from "url";
import { PDFParse } from "pdf-parse";

// Turbopack can't resolve pdfjs-dist's worker via dynamic import inside a Next.js
// server bundle ("Setting up fake worker failed"). Point it at the real file on
// disk instead (pathToFileURL handles spaces / non-ASCII chars in the project path).
let workerConfigured = false;
function ensureWorkerConfigured() {
  if (workerConfigured) return;
  const workerPath = path.join(
    process.cwd(),
    "node_modules",
    "pdf-parse",
    "dist",
    "pdf-parse",
    "cjs",
    "pdf.worker.mjs"
  );
  PDFParse.setWorker(pathToFileURL(workerPath).href);
  workerConfigured = true;
}

export async function extractPdfText(buffer: Buffer): Promise<{ text: string; pages: number }> {
  ensureWorkerConfigured();
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return { text: result.text.trim(), pages: result.total };
  } finally {
    await parser.destroy();
  }
}
