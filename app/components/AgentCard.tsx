"use client";

import { AgentId, AgentResponse, AgentScore } from "@/app/lib/types";

interface AgentCardProps {
  agent: AgentResponse;
  score?: AgentScore;
  isLoading?: boolean;
  delay?: number;
}

const AGENT_STYLES: Record<AgentId, { color: string; border: string; badge: string; bar: string; glow: string }> = {
  logical: {
    color: "text-blue-400",
    border: "border-blue-500/30",
    badge: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    bar: "bg-blue-500",
    glow: "glow-logical",
  },
  emotional: {
    color: "text-pink-400",
    border: "border-pink-500/30",
    badge: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
    bar: "bg-pink-500",
    glow: "glow-emotional",
  },
  pessimist: {
    color: "text-amber-400",
    border: "border-amber-500/30",
    badge: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    bar: "bg-amber-500",
    glow: "glow-pessimist",
  },
  visionary: {
    color: "text-violet-400",
    border: "border-violet-500/30",
    badge: "bg-violet-500/10 text-violet-400 border border-violet-500/20",
    bar: "bg-violet-500",
    glow: "glow-visionary",
  },
};

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  const pct = (value / 10) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-[--text-tertiary] font-mono uppercase tracking-wider">{label}</span>
        <span className="text-xs font-mono text-[--text-secondary]">{value}/10</span>
      </div>
      <div className="h-1 rounded-full bg-[--border] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SkeletonCard({ styles }: { styles: typeof AGENT_STYLES[AgentId] }) {
  return (
    <div className={`rounded-xl border ${styles.border} bg-[--surface] p-5 space-y-4`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg shimmer" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-32 rounded shimmer" />
          <div className="h-3 w-24 rounded shimmer" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 rounded shimmer" />
        <div className="h-3 w-4/5 rounded shimmer" />
        <div className="h-3 w-3/5 rounded shimmer" />
      </div>
      <div className="space-y-2 pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="w-1 h-1 rounded-full mt-2 shimmer flex-shrink-0" />
            <div className="h-3 rounded shimmer flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AgentCard({ agent, score, isLoading, delay = 0 }: AgentCardProps) {
  const styles = AGENT_STYLES[agent.id];

  if (isLoading) return <SkeletonCard styles={styles} />;

  return (
    <div
      className={`rounded-xl border ${styles.border} ${styles.glow} bg-[--surface] p-5 space-y-4 fade-in-up transition-all duration-300 hover:bg-[--elevated]`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl border ${styles.border} bg-[--elevated]`}>
            {agent.emoji}
          </div>
          <div>
            <h3 className={`font-display font-semibold text-sm ${styles.color}`}>{agent.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-[--text-tertiary]">Confidence</span>
              <span className={`text-xs font-mono ${styles.color}`}>{agent.confidence}%</span>
            </div>
          </div>
        </div>
        {score && (
          <div className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium ${styles.badge}`}>
            {score.total}/40
          </div>
        )}
      </div>

      {/* Stance */}
      <div className={`text-xs font-medium italic ${styles.color} opacity-80 leading-relaxed`}>
        "{agent.stance}"
      </div>

      {/* Core Argument */}
      <p className="text-xs text-[--text-secondary] leading-relaxed">
        {agent.core_argument}
      </p>

      {/* Key Points */}
      <ul className="space-y-2">
        {agent.key_points.map((point, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${styles.bar}`} />
            <span className="text-xs text-[--text-secondary] leading-relaxed">{point}</span>
          </li>
        ))}
      </ul>

      {/* Conclusion */}
      <div className="pt-2 border-t border-[--border]">
        <p className="text-xs text-[--text-primary] leading-relaxed font-medium">
          {agent.conclusion}
        </p>
      </div>

      {/* Score breakdown */}
      {score && (
        <div className="pt-3 border-t border-[--border] space-y-2">
          <p className="text-xs text-[--text-tertiary] font-mono uppercase tracking-wider mb-2">Performance</p>
          <ScoreBar label="Logic" value={score.logic} color={styles.bar} />
          <ScoreBar label="Practicality" value={score.practicality} color={styles.bar} />
          <ScoreBar label="Risk Aware" value={score.risk_awareness} color={styles.bar} />
          <ScoreBar label="Human Impact" value={score.human_impact} color={styles.bar} />
        </div>
      )}
    </div>
  );
}
