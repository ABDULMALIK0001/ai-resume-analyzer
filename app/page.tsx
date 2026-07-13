"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { UploadZone } from "@/components/upload-zone";
import { AnalyzingState } from "@/components/analyzing-state";
import { ResultsDashboard } from "@/components/results-dashboard";
import type { AnalysisResult } from "@/lib/schema";

type Status = "idle" | "analyzing" | "results";

export default function Home() {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function handleSubmit(file: File, jobDescription: string) {
    setStatus("analyzing");
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (jobDescription.trim()) fd.append("jobDescription", jobDescription);

      const res = await fetch("/api/analyze", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Please try again.");
        setStatus("idle");
        return;
      }

      setResult(data as AnalysisResult);
      setStatus("results");
    } catch {
      toast.error("Network error — please check your connection and try again.");
      setStatus("idle");
    }
  }

  return (
    <main className="flex flex-1 flex-col px-6 py-16 sm:py-24">
      <AnimatePresence mode="wait">
        {status === "idle" && (
          <motion.div key="idle" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <UploadZone onSubmit={handleSubmit} />
          </motion.div>
        )}
        {status === "analyzing" && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <AnalyzingState />
          </motion.div>
        )}
        {status === "results" && result && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <ResultsDashboard
              result={result}
              onReset={() => {
                setResult(null);
                setStatus("idle");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
