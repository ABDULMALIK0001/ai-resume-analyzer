"use client";

import { motion } from "framer-motion";

function scoreColor(score: number) {
  if (score < 50) return "var(--danger)";
  if (score < 75) return "var(--warning)";
  return "var(--success)";
}

function scoreLabel(score: number) {
  if (score < 50) return "Needs work";
  if (score < 75) return "Good start";
  return "Strong resume";
}

export function ScoreRing({ score, size = 176 }: { score: number; size?: number }) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = scoreColor(score);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--surface-soft)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
            transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="font-heading text-4xl font-extrabold text-foreground"
          >
            {score}
          </motion.span>
          <span className="text-xs font-medium text-muted-foreground">/ 100</span>
        </div>
      </div>
      <span
        className="rounded-full px-3 py-1 text-xs font-semibold"
        style={{ color, backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)` }}
      >
        {scoreLabel(score)}
      </span>
    </div>
  );
}
