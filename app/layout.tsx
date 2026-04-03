import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AGORA — AI Multi-Agent Debate System",
  description:
    "Four AI personalities analyze your question, critique each other, get scored, and synthesize a final answer.",
  keywords: ["AI", "debate", "multi-agent", "reasoning", "Groq"],
  openGraph: {
    title: "AGORA — AI Multi-Agent Debate System",
    description: "Four AI minds. One question. Zero consensus.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
