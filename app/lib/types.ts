export type AgentId = "logical" | "emotional" | "pessimist" | "visionary";

export interface AgentResponse {
  id: AgentId;
  name: string;
  emoji: string;
  stance: string;
  core_argument: string;
  key_points: string[];
  conclusion: string;
  confidence: number; // 0-100
}

export interface CritiqueEntry {
  critic: AgentId;
  target: AgentId;
  flaw: string;
  missing_perspective: string;
  risk_identified: string;
}

export interface AgentScore {
  logic: number;        // 0-10
  practicality: number; // 0-10
  risk_awareness: number; // 0-10
  human_impact: number; // 0-10
  total: number;        // 0-40
}

export interface DebateResult {
  agents: Record<AgentId, AgentResponse>;
  debate: CritiqueEntry[];
  scores: Record<AgentId, AgentScore>;
  final_answer: string;
  synthesis_reasoning: string;
  processing_time_ms: number;
}

export interface DebateRequest {
  input: string;
}
