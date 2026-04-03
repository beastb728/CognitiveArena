"use client";

import { CritiqueEntry, AgentId } from "@/app/lib/types";

interface DebateSectionProps {
  debate: CritiqueEntry[];
  isLoading?: boolean;
}

const AGENT_META: Record<AgentId, { name: string; emoji: string; color: string; bg: string }> = {
  logical: { name: "Logician", emoji: "🔬", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  emotional: { name: "Empath", emoji: "💗", color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  pessimist: { name: "Skeptic", emoji: "⚠️", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
  visionary: { name: "Visionary", emoji: "🚀", color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
};

function AgentBadge({ id }: { id: AgentId }) {
  const meta = AGENT_META[id];
  if (!meta) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border ${meta.bg} ${meta.color}`}>
      <span>{meta.emoji}</span>
      {meta.name}
    </span>
  );
}

function SkeletonDebate() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-4 rounded-xl bg-[--surface] border border-[--border] space-y-3">
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded shimmer" />
            <div className="h-4 w-4 rounded shimmer self-center" />
            <div className="h-6 w-20 rounded shimmer" />
          </div>
          <div className="space-y-2">
            <div className="h-3 rounded shimmer" />
            <div className="h-3 w-5/6 rounded shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DebateSection({ debate, isLoading }: DebateSectionProps) {
  if (isLoading) return <SkeletonDebate />;
  if (!debate?.length) return null;

  return (
    <div className="space-y-3">
      {debate.map((entry, i) => {
        const critic = AGENT_META[entry.critic as AgentId];
        const target = AGENT_META[entry.target as AgentId];
        return (
          <div
            key={i}
            className="p-4 rounded-xl bg-[--surface] border border-[--border] space-y-3 fade-in-up hover:border-[--muted] transition-colors"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap">
              <AgentBadge id={entry.critic as AgentId} />
              <span className="text-[--text-tertiary] text-xs">critiques</span>
              <AgentBadge id={entry.target as AgentId} />
            </div>

            {/* Flaw */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono text-[--text-tertiary] uppercase tracking-wider">Logical Flaw</span>
              </div>
              <p className="text-sm text-[--text-primary] leading-relaxed">{entry.flaw}</p>
            </div>

            {/* Two columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <span className="text-xs font-mono text-amber-500/70 uppercase tracking-wider">Missing Perspective</span>
                <p className="text-xs text-[--text-secondary] leading-relaxed">{entry.missing_perspective}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-mono text-red-500/70 uppercase tracking-wider">Risk Identified</span>
                <p className="text-xs text-[--text-secondary] leading-relaxed">{entry.risk_identified}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
