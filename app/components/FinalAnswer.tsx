"use client";

import { AgentScore, AgentId } from "@/app/lib/types";

interface FinalAnswerProps {
  final_answer: string;
  synthesis_reasoning: string;
  scores: Record<AgentId, AgentScore>;
  processing_time_ms: number;
  isLoading?: boolean;
}

const AGENT_INFO: Record<AgentId, { name: string; emoji: string; color: string; border: string }> = {
  logical: { name: "Logician", emoji: "🔬", color: "text-blue-400", border: "border-blue-500/30" },
  emotional: { name: "Empath", emoji: "💗", color: "text-pink-400", border: "border-pink-500/30" },
  pessimist: { name: "Skeptic", emoji: "⚠️", color: "text-amber-400", border: "border-amber-500/30" },
  visionary: { name: "Visionary", emoji: "🚀", color: "text-violet-400", border: "border-violet-500/30" },
};

function RankBadge({ rank }: { rank: number }) {
  const labels = ["🥇", "🥈", "🥉", "4th"];
  return <span className="text-sm">{labels[rank] ?? rank + 1}</span>;
}

export function FinalAnswer({
  final_answer,
  synthesis_reasoning,
  scores,
  processing_time_ms,
  isLoading,
}: FinalAnswerProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-emerald-500/30 bg-[--surface] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl shimmer" />
          <div className="space-y-2 flex-1">
            <div className="h-5 w-40 rounded shimmer" />
            <div className="h-3 w-24 rounded shimmer" />
          </div>
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 rounded shimmer" style={{ width: `${90 - i * 10}%` }} />
          ))}
        </div>
      </div>
    );
  }

  // Sort agents by score
  const ranked = (Object.entries(scores) as [AgentId, AgentScore][])
    .sort((a, b) => b[1].total - a[1].total);

  return (
    <div className="space-y-4">
      {/* Score Leaderboard */}
      <div className="rounded-xl border border-[--border] bg-[--surface] p-5">
        <h3 className="text-xs font-mono text-[--text-tertiary] uppercase tracking-widest mb-4">
          Debate Leaderboard
        </h3>
        <div className="space-y-2">
          {ranked.map(([id, score], i) => {
            const info = AGENT_INFO[id];
            const pct = (score.total / 40) * 100;
            return (
              <div key={id} className="flex items-center gap-3">
                <RankBadge rank={i} />
                <span className={`text-sm font-medium ${info.color} w-20`}>{info.emoji} {info.name}</span>
                <div className="flex-1 h-2 bg-[--border] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 delay-300`}
                    style={{
                      width: `${pct}%`,
                      background: id === "logical" ? "#3B82F6"
                        : id === "emotional" ? "#EC4899"
                        : id === "pessimist" ? "#F59E0B"
                        : "#8B5CF6",
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-[--text-secondary] w-12 text-right">
                  {score.total}/40
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Synthesis */}
      <div className="rounded-xl border border-emerald-500/30 glow-synth bg-[--surface] p-6 space-y-4 fade-in-up">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-xl">
              ⚡
            </div>
            <div>
              <h3 className="font-display font-bold text-emerald-400">Synthesized Answer</h3>
              <p className="text-xs text-[--text-tertiary] mt-0.5">All agents integrated</p>
            </div>
          </div>
          <span className="text-xs font-mono text-[--text-tertiary] shrink-0">
            {(processing_time_ms / 1000).toFixed(1)}s
          </span>
        </div>

        {/* Synthesis reasoning */}
        <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-lg p-3">
          <p className="text-xs font-mono text-emerald-400/70 uppercase tracking-wider mb-1.5">Synthesis method</p>
          <p className="text-xs text-[--text-secondary] leading-relaxed italic">{synthesis_reasoning}</p>
        </div>

        {/* Final answer */}
        <div className="prose max-w-none">
          <p className="text-sm text-[--text-primary] leading-7">
            {final_answer}
          </p>
        </div>

        {/* Agents that contributed */}
        <div className="flex items-center gap-2 pt-2 border-t border-[--border] flex-wrap">
          <span className="text-xs text-[--text-tertiary]">Integrated from:</span>
          {(Object.keys(AGENT_INFO) as AgentId[]).map((id) => (
            <span key={id} className={`text-xs ${AGENT_INFO[id].color}`}>
              {AGENT_INFO[id].emoji} {AGENT_INFO[id].name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
