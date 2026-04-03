"use client";

import { useEffect, useState } from "react";

const PHASES = [
  { label: "Dispatching agents...", icon: "⚡", detail: "Spinning up 4 parallel reasoning engines" },
  { label: "Agents deliberating...", icon: "🧠", detail: "Each agent analyzing from their unique perspective" },
  { label: "Cross-examination...", icon: "⚔️", detail: "Agents critiquing each other's blind spots" },
  { label: "Scoring debate...", icon: "📊", detail: "Impartial evaluation across 4 dimensions" },
  { label: "Synthesizing answer...", icon: "⚡", detail: "Integrating all perspectives into one truth" },
];

export function LoadingState({ isVisible }: { isVisible: boolean }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setPhase(0);
      return;
    }
    const interval = setInterval(() => {
      setPhase((p) => Math.min(p + 1, PHASES.length - 1));
    }, 3500);
    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  const current = PHASES[phase];

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      {/* Central pulsing icon */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-blue-500/10 animate-ping" />
        <div className="absolute inset-2 rounded-full bg-blue-500/10 animate-pulse" />
        <span className="relative text-3xl">{current.icon}</span>
      </div>

      {/* Phase label */}
      <div className="text-center space-y-1">
        <p className="font-display font-semibold text-lg text-[--text-primary]">{current.label}</p>
        <p className="text-sm text-[--text-secondary]">{current.detail}</p>
      </div>

      {/* Phase dots */}
      <div className="flex gap-2">
        {PHASES.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === phase
                ? "w-6 bg-blue-500"
                : i < phase
                ? "w-2 bg-blue-500/40"
                : "w-2 bg-[--border]"
            }`}
          />
        ))}
      </div>

      {/* Agent activity indicators */}
      <div className="flex gap-4">
        {[
          { name: "Logician", emoji: "🔬", color: "bg-blue-500" },
          { name: "Empath", emoji: "💗", color: "bg-pink-500" },
          { name: "Skeptic", emoji: "⚠️", color: "bg-amber-500" },
          { name: "Visionary", emoji: "🚀", color: "bg-violet-500" },
        ].map((agent, i) => (
          <div key={agent.name} className="flex flex-col items-center gap-1.5">
            <div className="relative w-9 h-9 rounded-lg bg-[--surface] border border-[--border] flex items-center justify-center text-lg">
              {agent.emoji}
              <div
                className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full ${agent.color} border-2 border-[--obsidian] pulse-dot`}
                style={{ animationDelay: `${i * 200}ms` }}
              />
            </div>
            <span className="text-xs text-[--text-tertiary]">{agent.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
