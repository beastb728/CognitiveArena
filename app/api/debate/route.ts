import { NextRequest, NextResponse } from "next/server";
import { orchestrateDebate } from "@/app/lib/orchestrator";
import { DebateRequest } from "@/app/lib/types";

export const maxDuration = 60; // Vercel function timeout

export async function POST(request: NextRequest) {
  try {
    const body: DebateRequest = await request.json();

    if (!body.input || typeof body.input !== "string") {
      return NextResponse.json(
        { error: "Request must include a non-empty 'input' string." },
        { status: 400 }
      );
    }

    const trimmed = body.input.trim();
    if (trimmed.length < 5) {
      return NextResponse.json(
        { error: "Input too short. Please provide a meaningful question or topic." },
        { status: 400 }
      );
    }

    if (trimmed.length > 1000) {
      return NextResponse.json(
        { error: "Input too long. Please keep it under 1000 characters." },
        { status: 400 }
      );
    }

    const result = await orchestrateDebate(trimmed);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    console.error("[Debate API Error]", error);

    if (error instanceof Error && error.message.includes("GROQ_API_KEY")) {
      return NextResponse.json(
        { error: "Groq API key not configured. Add GROQ_API_KEY to your environment variables." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "Debate engine encountered an error. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "online",
    description: "AI Multi-Agent Debate System",
    endpoint: "POST /api/debate",
    body: { input: "your question here" },
  });
}
