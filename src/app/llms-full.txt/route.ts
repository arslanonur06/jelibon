import { NextResponse } from "next/server";
import { buildLlmsFullTxt, llmsResponseHeaders } from "@/lib/llms-document";

export const dynamic = "force-static";

/** Full indexable URL list for LLM crawlers. */
export function GET() {
  return new NextResponse(buildLlmsFullTxt(), {
    headers: llmsResponseHeaders(),
  });
}
