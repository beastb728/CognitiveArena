# AGORA — AI Multi-Agent Debate System

> Four AI minds. One question. Zero consensus — until the synthesis.

AGORA is a production-ready multi-agent deliberation system where four distinct AI personalities analyze any question, critique each other, get scored, and synthesize a final answer. This is **not a chatbot** — it's a structured reasoning engine.

---

## Architecture

```
User Input
    │
    ▼
POST /api/debate
    │
    ├──► [PARALLEL] 4 Agent LLM Calls (Groq)
    │         ├── 🔬 Logician    → Structured JSON response
    │         ├── 💗 Empath      → Structured JSON response
    │         ├── ⚠️  Skeptic     → Structured JSON response
    │         └── 🚀 Visionary   → Structured JSON response
    │
    ├──► [PARALLEL] Debate + Scoring LLM Calls
    │         ├── Cross-agent critiques (4 pairings)
    │         └── Dimension scoring (logic/practicality/risk/human)
    │
    └──► Final Synthesis LLM Call
              └── Integrated answer resolving all conflicts
```

**Tech Stack:**
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS + custom CSS animations
- **AI:** Groq API (llama-3.3-70b-versatile)
- **Deployment:** Vercel

---

## The Four Agents

| Agent | Role | Lens |
|-------|------|------|
| 🔬 **The Logician** | Cold, precise, data-driven | Formal logic, causal chains, empirical evidence |
| 💗 **The Empath** | Human-centered, psychologically astute | Emotions, relationships, dignity, wellbeing |
| ⚠️ **The Skeptic** | Risk analyst, adversarial thinker | Failure modes, hidden costs, second-order effects |
| 🚀 **The Visionary** | Forward-looking, transformative | Paradigm shifts, emergent possibilities, long-term |

---

## System Flow

1. **Agent Phase** — All 4 agents analyze the input in parallel via Groq
2. **Debate Phase** — Agents critique each other (logical→emotional, emotional→pessimist, etc.)
3. **Scoring Phase** — Each agent scored on: Logic, Practicality, Risk Awareness, Human Impact (0–10 each)
4. **Synthesis Phase** — Master synthesizer integrates all perspectives into one definitive answer

---

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/agora-debate-ai
cd agora-debate-ai
npm install
```

### 2. Get a Groq API Key

1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up (free)
3. Create an API key

### 3. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
GROQ_API_KEY=your_actual_key_here
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### Option A: One-click (recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/agora-debate-ai)

### Option B: Vercel CLI

```bash
npm i -g vercel
vercel

# Add your API key as a secret
vercel env add GROQ_API_KEY
```

### Option C: Vercel Dashboard

1. Push to GitHub
2. Import project at [vercel.com/new](https://vercel.com/new)
3. Add `GROQ_API_KEY` in Environment Variables
4. Deploy

---

## API Reference

### `POST /api/debate`

**Request:**
```json
{
  "input": "Should humanity pursue immortality through technology?"
}
```

**Response:**
```json
{
  "agents": {
    "logical": {
      "id": "logical",
      "name": "The Logician",
      "emoji": "🔬",
      "stance": "...",
      "core_argument": "...",
      "key_points": ["...", "...", "..."],
      "conclusion": "...",
      "confidence": 85
    },
    "emotional": { ... },
    "pessimist": { ... },
    "visionary": { ... }
  },
  "debate": [
    {
      "critic": "logical",
      "target": "emotional",
      "flaw": "...",
      "missing_perspective": "...",
      "risk_identified": "..."
    }
    // 3 more critiques
  ],
  "scores": {
    "logical": {
      "logic": 8,
      "practicality": 7,
      "risk_awareness": 6,
      "human_impact": 5,
      "total": 26
    }
    // ...other agents
  },
  "final_answer": "...",
  "synthesis_reasoning": "...",
  "processing_time_ms": 8420
}
```

### `GET /api/debate`

Returns API status and usage instructions.

---

## Project Structure

```
debate-ai/
├── app/
│   ├── api/
│   │   └── debate/
│   │       └── route.ts          # Main API endpoint
│   ├── components/
│   │   ├── AgentCard.tsx         # Individual agent display + scores
│   │   ├── DebateSection.tsx     # Cross-agent critiques
│   │   ├── FinalAnswer.tsx       # Synthesis + leaderboard
│   │   └── LoadingState.tsx      # Animated loading phases
│   ├── lib/
│   │   ├── types.ts              # Shared TypeScript types
│   │   ├── groq.ts               # Groq client singleton
│   │   ├── agents.ts             # Agent definitions + system prompts
│   │   └── orchestrator.ts       # 4-step debate orchestration
│   ├── globals.css               # Tailwind + custom animations
│   ├── layout.tsx                # Root layout + metadata
│   └── page.tsx                  # Main UI page
├── vercel.json                   # Vercel config
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Performance Notes

- Agent calls run **in parallel** — 4 LLM calls fire simultaneously
- Debate + scoring also run in parallel (after agents complete)
- Total latency: typically **8–15 seconds** for full pipeline
- Groq's Llama 3.3 70B is used for speed + quality balance
- All JSON parsing has fallbacks — no crashes on malformed LLM output

---

## Customization

### Add a 5th Agent

1. Add to `AGENTS` array in `app/lib/agents.ts`
2. Add to `AgentId` union in `app/lib/types.ts`
3. Add styling in `AgentCard.tsx`
4. Update debate pairing prompt in `orchestrator.ts`

### Change the Model

In `app/lib/groq.ts`:
```typescript
export const GROQ_MODEL = "llama-3.3-70b-versatile";
// Options: "llama-3.1-8b-instant" (faster), "mixtral-8x7b-32768"
```

### Adjust Debate Pairings

In `orchestrator.ts`, the critique prompt specifies:
```
1. logical critiques emotional
2. emotional critiques pessimist
3. pessimist critiques visionary
4. visionary critiques logical
```
Modify as desired.

---

## License

MIT — use freely, credit appreciated.

---

*Built with Next.js + Groq + TypeScript. Not a chatbot.*
