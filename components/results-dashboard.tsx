"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/score-ring";
import type { AnalysisResult } from "@/lib/schema";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

function Section({
  title,
  icon,
  children,
  delay = 0,
  className = "",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={`rounded-2xl border border-border bg-surface p-6 shadow-[0_1px_3px_rgba(15,93,122,0.06)] ${className}`}
    >
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-soft text-primary">
          {icon}
        </div>
        <h2 className="font-heading text-[15px] font-bold">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}

function toReport(result: AnalysisResult): string {
  const lines = [
    `Resume Score: ${result.overallScore}/100`,
    "",
    result.summary,
    "",
    "Strengths:",
    ...result.strengths.map((s) => `- ${s}`),
    "",
    "Weaknesses:",
    ...result.weaknesses.map((s) => `- ${s}`),
    "",
    "Suggestions:",
    ...result.suggestions.map((s, i) => `${i + 1}. ${s}`),
  ];
  if (result.jobMatch) {
    lines.push("", `Job Match: ${result.jobMatch.score}/100 — ${result.jobMatch.verdict}`);
  }
  return lines.join("\n");
}

export function ResultsDashboard({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl pb-16">
      {/* Hero: score */}
      <motion.div
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col items-center rounded-2xl border border-border bg-surface px-6 py-10 text-center shadow-[0_1px_3px_rgba(15,93,122,0.06)]"
      >
        <ScoreRing score={result.overallScore} />
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          {result.summary}
        </p>
      </motion.div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Section title="Strengths" icon={<CheckCircle2 className="h-4 w-4" />} delay={0.05}>
          <ul className="space-y-2.5">
            {result.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Gaps to address" icon={<TriangleAlert className="h-4 w-4" />} delay={0.1}>
          <ul className="space-y-2.5">
            {result.weaknesses.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* ATS + missing keywords */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Section
          title="ATS Friendliness"
          icon={result.atsFriendly.pass ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          delay={0.15}
        >
          <Badge
            className="mb-3"
            style={{
              backgroundColor: result.atsFriendly.pass
                ? "color-mix(in oklab, var(--success) 14%, transparent)"
                : "color-mix(in oklab, var(--danger) 14%, transparent)",
              color: result.atsFriendly.pass ? "var(--success)" : "var(--danger)",
            }}
          >
            {result.atsFriendly.pass ? "Passes ATS checks" : "May struggle with ATS"}
          </Badge>
          <ul className="space-y-2">
            {result.atsFriendly.reasons.map((r, i) => (
              <li key={i} className="text-[13.5px] leading-relaxed text-muted-foreground">
                {r}
              </li>
            ))}
          </ul>
        </Section>

        {result.missingKeywords.length > 0 && (
          <Section title="Missing Keywords" icon={<Sparkles className="h-4 w-4" />} delay={0.2}>
            <div className="flex flex-wrap gap-2">
              {result.missingKeywords.map((k, i) => (
                <span
                  key={i}
                  className="rounded-md bg-surface-soft px-2.5 py-1 text-xs font-semibold text-foreground"
                >
                  {k}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* Before / After rewrites — the signature feature */}
      {result.rewrites.length > 0 && (
        <Section
          title="Rewrite Suggestions"
          icon={<ArrowRight className="h-4 w-4" />}
          delay={0.25}
          className="mt-5"
        >
          <div className="space-y-4">
            {result.rewrites.map((r, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface-soft/60 p-4">
                <div className="mb-2 flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 rounded-md bg-danger/10 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-danger">
                    Before
                  </span>
                  <p className="text-[13.5px] leading-relaxed text-muted-foreground line-through decoration-danger/40">
                    {r.before}
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 rounded-md bg-success/10 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-success">
                    After
                  </span>
                  <p className="text-[13.5px] font-medium leading-relaxed text-foreground">{r.after}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Suggestions */}
      <Section title="Actionable Suggestions" icon={<TrendingUp className="h-4 w-4" />} delay={0.3} className="mt-5">
        <ol className="space-y-3">
          {result.suggestions.map((s, i) => (
            <li key={i} className="flex items-start gap-3 text-[13.5px] leading-relaxed">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </Section>

      {/* Job match */}
      {result.jobMatch && (
        <Section title="Job Match Score" icon={<TrendingUp className="h-4 w-4" />} delay={0.35} className="mt-5">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-heading text-2xl font-extrabold">{result.jobMatch.score}%</span>
          </div>
          <Progress value={result.jobMatch.score} className="h-2" />
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{result.jobMatch.verdict}</p>
        </Section>
      )}

      {/* Actions */}
      <motion.div
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
        className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center"
      >
        <Button variant="outline" onClick={onReset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Analyze another
        </Button>
        <Button
          variant="secondary"
          className="gap-2"
          onClick={() => {
            navigator.clipboard.writeText(toReport(result));
            toast.success("Report copied to clipboard");
          }}
        >
          <Copy className="h-4 w-4" />
          Copy report
        </Button>
      </motion.div>
    </div>
  );
}
