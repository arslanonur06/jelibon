import { NextResponse } from "next/server";
import { buildLlmsTxt, llmsResponseHeaders } from "@/lib/llms-document";

export const dynamic = "force-static";

/** Curated LLM index. Spec: https://llmstxt.org */
export function GET() {
  return new NextResponse(buildLlmsTxt(), {
    headers: llmsResponseHeaders(),
  });
}
