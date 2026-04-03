import { callGroq } from "./groq";
import { AGENTS, parseAgentResponse } from "./agents";
import {
  AgentId,
  AgentResponse,
  AgentScore,
  CritiqueEntry,
  DebateResult,
} from "./types";

// ─── STEP 1: Run all 4 agents in parallel ────────────────────────────────────
async function runAgents(userInput: string): Promise<Record<AgentId, AgentResponse>> {
  const agentPromises = AGENTS.map(async (agent) => {
    const raw = await callGroq(
      agent.systemPrompt,
      `Analyze this topic/question and respond in character:\n\n"${userInput}"`,
      700
    );
    return { id: agent.id, response: parseAgentResponse(raw, agent.id) };
  });

  const results = await Promise.all(agentPromises);
  return Object.fromEntries(results.map((r) => [r.id, r.response])) as Record<
    AgentId,
    AgentResponse
  >;
}

// ─── STEP 2: Generate cross-agent critiques ───────────────────────────────────
async function runDebate(
  userInput: string,
  agents: Record<AgentId, AgentResponse>
): Promise<CritiqueEntry[]> {
  const CRITIQUE_SYSTEM = `You are a meta-analyst orchestrating a multi-agent debate. Your job is to generate targeted, sharp critiques between AI agents who have analyzed a topic from different perspectives.

You must produce valid JSON only — no prose, no markdown, no backticks.

Return an array of critique objects with this structure:
[
  {
    "critic": "agent_id_of_the_critic",
    "target": "agent_id_of_the_target",
    "flaw": "specific logical or perspective flaw in the target's argument",
    "missing_perspective": "what crucial angle the target completely missed",
    "risk_identified": "the specific risk or danger in the target's reasoning"
  }
]

Generate exactly 4 critiques following this pairing pattern:
1. logical critiques emotional
2. emotional critiques pessimist  
3. pessimist critiques visionary
4. visionary critiques logical

Each critique must be sharp, specific, and directly reference the actual arguments made. Not generic — real engagement with the content.`;

  const agentSummary = Object.entries(agents)
    .map(
      ([id, a]) =>
        `[${id.toUpperCase()}] ${a.name}: "${a.stance}" — Core: ${a.core_argument}`
    )
    .join("\n\n");

  const raw = await callGroq(
    CRITIQUE_SYSTEM,
    `Topic: "${userInput}"\n\nAgent positions:\n${agentSummary}\n\nGenerate 4 critiques following the specified pairings.`,
    900
  );

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Fallback critiques
    return [
      {
        critic: "logical",
        target: "emotional",
        flaw: "Argument lacks quantifiable evidence.",
        missing_perspective: "Ignores systemic data patterns.",
        risk_identified: "Emotional reasoning can lead to policy errors.",
      },
      {
        critic: "emotional",
        target: "pessimist",
        flaw: "Excessive focus on failure ignores human resilience.",
        missing_perspective: "Community and solidarity as counter-forces.",
        risk_identified: "Pessimism becomes a self-fulfilling prophecy.",
      },
      {
        critic: "pessimist",
        target: "visionary",
        flaw: "Transformative vision ignores implementation complexity.",
        missing_perspective: "Resource constraints and political reality.",
        risk_identified: "Utopian solutions collapse under real-world friction.",
      },
      {
        critic: "visionary",
        target: "logical",
        flaw: "Pure logic anchors to present conditions, missing emergent possibilities.",
        missing_perspective: "Paradigm shifts invalidate current data models.",
        risk_identified: "Overly rational frameworks miss discontinuous change.",
      },
    ];
  }
}

// ─── STEP 3: Score each agent ─────────────────────────────────────────────────
async function scoreAgents(
  userInput: string,
  agents: Record<AgentId, AgentResponse>,
  debate: CritiqueEntry[]
): Promise<Record<AgentId, AgentScore>> {
  const SCORING_SYSTEM = `You are an impartial judge scoring AI agents on their debate performance. Score each agent on 4 dimensions (0-10 each).

Scoring rubric:
- logic (0-10): How sound and coherent is the reasoning?
- practicality (0-10): How actionable and realistic are the recommendations?
- risk_awareness (0-10): How well does the agent identify and address risks?
- human_impact (0-10): How well does the agent account for effects on people?

Return ONLY valid JSON, no prose, no markdown:
{
  "logical": { "logic": 8, "practicality": 7, "risk_awareness": 6, "human_impact": 5, "total": 26 },
  "emotional": { "logic": 5, "practicality": 6, "risk_awareness": 5, "human_impact": 9, "total": 25 },
  "pessimist": { "logic": 7, "practicality": 6, "risk_awareness": 9, "human_impact": 6, "total": 28 },
  "visionary": { "logic": 6, "practicality": 5, "risk_awareness": 4, "human_impact": 7, "total": 22 }
}

The total must be the exact sum of the four sub-scores. Be fair but differentiated — not all agents should score equally.`;

  const summaries = Object.entries(agents)
    .map(([id, a]) => `[${id}] ${a.core_argument} Conclusion: ${a.conclusion}`)
    .join("\n\n");

  const critiquesSummary = debate
    .map((c) => `${c.critic} → ${c.target}: ${c.flaw}`)
    .join("\n");

  const raw = await callGroq(
    SCORING_SYSTEM,
    `Topic: "${userInput}"\n\nAgent arguments:\n${summaries}\n\nCritiques received:\n${critiquesSummary}\n\nScore all 4 agents.`,
    500
  );

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    const parsed = JSON.parse(cleaned);
    // Recalculate totals to ensure correctness
    const validated: Record<string, AgentScore> = {};
    for (const [id, score] of Object.entries(parsed) as [string, AgentScore][]) {
      const s = score as AgentScore;
      validated[id] = {
        logic: s.logic ?? 5,
        practicality: s.practicality ?? 5,
        risk_awareness: s.risk_awareness ?? 5,
        human_impact: s.human_impact ?? 5,
        total: (s.logic ?? 5) + (s.practicality ?? 5) + (s.risk_awareness ?? 5) + (s.human_impact ?? 5),
      };
    }
    return validated as Record<AgentId, AgentScore>;
  } catch {
    const defaultScore = (): AgentScore => ({
      logic: 6, practicality: 6, risk_awareness: 6, human_impact: 6, total: 24,
    });
    return {
      logical: defaultScore(),
      emotional: defaultScore(),
      pessimist: defaultScore(),
      visionary: defaultScore(),
    };
  }
}

// ─── STEP 4: Final synthesis ──────────────────────────────────────────────────
async function synthesize(
  userInput: string,
  agents: Record<AgentId, AgentResponse>,
  debate: CritiqueEntry[],
  scores: Record<AgentId, AgentScore>
): Promise<{ final_answer: string; synthesis_reasoning: string }> {
  const SYNTHESIS_SYSTEM = `You are the Master Synthesizer — a superintelligent meta-agent who reads the full output of a multi-agent debate and produces the single best answer. You do not favor any agent. You integrate the strongest elements from all perspectives, resolve contradictions, and produce a nuanced, actionable, and human-centered conclusion.

Your final answer must:
- Draw explicitly on insights from all 4 agents
- Resolve the key tensions and contradictions surfaced in the debate
- Be specific and actionable — not vague platitudes
- Acknowledge the most important risks (from the Skeptic)
- Honor the human dimension (from the Empath)
- Be grounded in logic (from the Logician)
- Point toward transformative possibility (from the Visionary)

Return ONLY valid JSON:
{
  "synthesis_reasoning": "2-3 sentences explaining HOW you integrated the agents and resolved conflicts",
  "final_answer": "4-6 sentences of the definitive, integrated answer that transcends any single agent's perspective"
}`;

  const allPositions = Object.entries(agents)
    .map(
      ([id, a]) =>
        `[${id.toUpperCase()} — Score: ${scores[id as AgentId]?.total ?? "?"}/40]\nStance: ${a.stance}\nArgument: ${a.core_argument}\nConclusion: ${a.conclusion}`
    )
    .join("\n\n");

  const critiqueLines = debate
    .map((c) => `• ${c.critic} → ${c.target}: ${c.flaw} | Risk: ${c.risk_identified}`)
    .join("\n");

  const raw = await callGroq(
    SYNTHESIS_SYSTEM,
    `Original question: "${userInput}"\n\nAll agent positions:\n${allPositions}\n\nDebate critiques:\n${critiqueLines}\n\nSynthesize the best possible answer.`,
    800
  );

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      synthesis_reasoning:
        "Integrated logical analysis with human-centered considerations and risk awareness.",
      final_answer: cleaned.slice(0, 500) || "Synthesis unavailable. Please retry.",
    };
  }
}

// ─── MAIN ORCHESTRATOR ────────────────────────────────────────────────────────
export async function orchestrateDebate(userInput: string): Promise<DebateResult> {
  const start = Date.now();

  // Step 1: All agents analyze in parallel
  const agents = await runAgents(userInput);

  // Step 2 & 3: Debate and scoring can start after agents (run in parallel)
  const [debate, scores] = await Promise.all([
    runDebate(userInput, agents),
    scoreAgents(userInput, agents, []), // preliminary scoring without debate
  ]);

  // Step 4: Final synthesis
  const { final_answer, synthesis_reasoning } = await synthesize(
    userInput,
    agents,
    debate,
    scores
  );

  return {
    agents,
    debate,
    scores,
    final_answer,
    synthesis_reasoning,
    processing_time_ms: Date.now() - start,
  };
}
