# CognitiveArena: AGORA

Ask one question, get four AI agents with opposite instincts to argue about it, critique each other, get scored, and then merge into one answer.

The app is called **AGORA**. It's a Next.js app that runs a fixed multi-agent pipeline on Groq (`llama-3.3-70b-versatile`, free tier).

## The agents

| Agent | Looks at the question through |
| --- | --- |
| 🔬 The Logician | Evidence, causal chains, formal logic |
| 💗 The Empath | People, emotions, wellbeing |
| ⚠️ The Skeptic | Risks, hidden costs, failure modes |
| 🚀 The Visionary | Long-term change and new possibilities |

## How a debate runs

```
question
   │
   ├─► 4 agents answer in parallel          (4 LLM calls, strict JSON)
   │
   ├─► in parallel:
   │     ├─ critiques: each agent attacks another   (1 call → 4 critiques)
   │     └─ scoring: logic, practicality, risk awareness, human impact, 0–10 each   (1 call)
   │
   └─► synthesis: one answer that resolves the conflicts   (1 call)
```

Seven LLM calls per question. Every agent replies in a fixed JSON shape, so the UI can render stances, key points, confidence, critiques and score bars. If the critique, scoring or synthesis step returns bad JSON, a fallback keeps the page working.

## Run it

```bash
npm install
echo "GROQ_API_KEY=your_key" > .env.local   # free key: https://console.groq.com
npm run dev                                   # http://localhost:3000
```

Deploys to Vercel as is; add `GROQ_API_KEY` in the project's environment variables.

## API

`POST /api/debate` with `{ "input": "your question" }` returns the four agent responses, the critiques, the scores, the final answer and the processing time.

## Code

| File | What it does |
| --- | --- |
| `app/lib/agents.ts` | The four personas and their system prompts |
| `app/lib/orchestrator.ts` | The pipeline: agents → critiques + scores → synthesis |
| `app/lib/groq.ts` | Groq client |
| `app/api/debate/route.ts` | API route |
| `app/components/` | Agent cards, debate view, final answer, loading state |
