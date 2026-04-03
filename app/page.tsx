"use client";

import { useState, useRef } from "react";
import { AgentCard } from "./components/AgentCard";
import { DebateSection } from "./components/DebateSection";
import { FinalAnswer } from "./components/FinalAnswer";
import { LoadingState } from "./components/LoadingState";
import { DebateResult, AgentId } from "./lib/types";
import { AGENTS } from "./lib/agents";

const EXAMPLE_QUESTIONS = [
  "Should humanity pursue immortality through technology?",
  "Is remote work better than office work?",
  "Should AI replace teachers in schools?",
  "Is social media doing more harm than good?",
  "Should we colonize Mars before fixing Earth?",
];

const AGENT_IDS: AgentId[] = ["logical", "emotional", "pessimist", "visionary"];

export default function Home() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DebateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"agents" | "debate" | "verdict">("agents");
  const resultRef = useRef<HTMLDivElement>(null);

  async function handleDebate() {
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setActiveTab("agents");

    try {
      const res = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setResult(data as DebateResult);
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleDebate();
    }
  }

  return (
    <div className="min-h-screen bg-[--obsidian] grid-bg">
      {/* Scan line when loading */}
      {isLoading && <div className="scan-line" />}

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">

        {/* ── Hero Header ── */}
        <header className="text-center space-y-4 pt-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[--border] bg-[--surface] text-xs font-mono text-[--text-tertiary] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 pulse-dot" />
            GROQ-POWERED · 4 AGENTS · REAL-TIME DELIBERATION
          </div>
          <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[--text-primary]">
            AG<span className="text-blue-500">O</span>RA
          </h1>
          <p className="text-[--text-secondary] text-lg max-w-xl mx-auto leading-relaxed">
            Four AI minds. One question. Zero consensus — until the synthesis.
          </p>
          <p className="text-xs text-[--text-tertiary] font-mono">
            Logical × Emotional × Skeptical × Visionary
          </p>
        </header>

        {/* ── Input Section ── */}
        <section className="max-w-2xl mx-auto space-y-4">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question that deserves more than one perspective..."
              rows={3}
              maxLength={1000}
              className="w-full px-4 py-4 rounded-xl bg-[--surface] border border-[--border] text-[--text-primary] placeholder-[--text-tertiary] text-sm leading-relaxed resize-none transition-all duration-200 focus:border-blue-500/50 focus:bg-[--elevated] font-body"
            />
            <div className="absolute bottom-3 right-3 text-xs font-mono text-[--text-tertiary]">
              {input.length}/1000
            </div>
          </div>

          {/* Example questions */}
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => setInput(q)}
                className="px-3 py-1.5 rounded-lg text-xs text-[--text-secondary] border border-[--border] bg-[--surface] hover:border-[--muted] hover:text-[--text-primary] transition-all duration-150"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Submit */}
          <button
            onClick={handleDebate}
            disabled={!input.trim() || isLoading}
            className="w-full py-3.5 rounded-xl font-display font-semibold text-sm tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden group"
            style={{
              background: isLoading
                ? "var(--elevated)"
                : "linear-gradient(135deg, #3B82F6, #8B5CF6)",
              color: "white",
            }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Deliberating...
                </>
              ) : (
                <>
                  ⚡ Start Debate
                  <span className="text-xs opacity-60 font-mono font-normal">⌘↵</span>
                </>
              )}
            </span>
            {!isLoading && (
              <div className="absolute inset-0 bg-white/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
            )}
          </button>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400 fade-in-up">
              ⚠️ {error}
            </div>
          )}
        </section>

        {/* ── Loading State ── */}
        {isLoading && (
          <section className="max-w-2xl mx-auto">
            <LoadingState isVisible={isLoading} />
          </section>
        )}

        {/* ── Results ── */}
        {result && !isLoading && (
          <section ref={resultRef} className="space-y-6 fade-in-up">
            {/* Topic header */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[--border]" />
              <div className="px-4 py-2 rounded-full bg-[--surface] border border-[--border] text-xs text-[--text-secondary] font-mono max-w-sm truncate">
                "{input.slice(0, 60)}{input.length > 60 ? "..." : ""}"
              </div>
              <div className="flex-1 h-px bg-[--border]" />
            </div>

            {/* Tab navigation */}
            <div className="flex gap-1 p-1 rounded-xl bg-[--surface] border border-[--border] max-w-sm mx-auto">
              {(["agents", "debate", "verdict"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all duration-200 ${
                    activeTab === tab
                      ? "bg-[--elevated] text-[--text-primary] shadow"
                      : "text-[--text-tertiary] hover:text-[--text-secondary]"
                  }`}
                >
                  {tab === "agents" ? "🧠 Agents" : tab === "debate" ? "⚔️ Debate" : "⚡ Verdict"}
                </button>
              ))}
            </div>

            {/* Agents Tab */}
            {activeTab === "agents" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {AGENT_IDS.map((id, i) => (
                  <AgentCard
                    key={id}
                    agent={result.agents[id]}
                    score={result.scores[id]}
                    delay={i * 100}
                  />
                ))}
              </div>
            )}

            {/* Debate Tab */}
            {activeTab === "debate" && (
              <div className="max-w-3xl mx-auto space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-sm font-display font-semibold text-[--text-primary]">Cross-Examination</span>
                  <span className="text-xs text-[--text-tertiary] bg-[--surface] px-2 py-0.5 rounded-full border border-[--border]">
                    {result.debate.length} critiques
                  </span>
                </div>
                <DebateSection debate={result.debate} />
              </div>
            )}

            {/* Verdict Tab */}
            {activeTab === "verdict" && (
              <div className="max-w-3xl mx-auto">
                <FinalAnswer
                  final_answer={result.final_answer}
                  synthesis_reasoning={result.synthesis_reasoning}
                  scores={result.scores}
                  processing_time_ms={result.processing_time_ms}
                />
              </div>
            )}

            {/* Quick nav between tabs */}
            <div className="flex justify-center gap-3 pt-2">
              {activeTab !== "debate" && (
                <button
                  onClick={() => setActiveTab(activeTab === "agents" ? "debate" : "agents")}
                  className="px-4 py-2 text-xs text-[--text-tertiary] border border-[--border] rounded-lg hover:text-[--text-secondary] hover:border-[--muted] transition-all"
                >
                  {activeTab === "agents" ? "→ View Debate" : "← Back to Agents"}
                </button>
              )}
              {activeTab !== "verdict" && (
                <button
                  onClick={() => setActiveTab("verdict")}
                  className="px-4 py-2 text-xs text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/5 transition-all"
                >
                  ⚡ Jump to Verdict
                </button>
              )}
            </div>
          </section>
        )}

        {/* ── Footer ── */}
        <footer className="text-center pt-8 border-t border-[--border] space-y-2">
          <div className="flex items-center justify-center gap-4 text-xs text-[--text-tertiary] font-mono">
            <span>AGORA v1.0</span>
            <span>·</span>
            <span>Powered by Groq + Llama 3.3 70B</span>
            <span>·</span>
            <span>Next.js App Router</span>
          </div>
          <p className="text-xs text-[--text-tertiary]">
            Multi-agent deliberation. Not a chatbot.
          </p>
        </footer>
      </div>
    </div>
  );
}
