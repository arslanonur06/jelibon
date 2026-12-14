import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/constants";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  const host = (() => {
    try {
      return new URL(base).host;
    } catch {
      return "jelibon.app";
    }
  })();

  const searchAndAiAgents = [
    "Googlebot",
    "Googlebot-Image",
    "Google-Extended",
    "GoogleOther",
    "Bingbot",
    "GPTBot",
    "ChatGPT-User",
    "OAI-SearchBot",
    "ClaudeBot",
    "Claude-SearchBot",
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Applebot",
    "Applebot-Extended",
    "CCBot",
    "Amazonbot",
    "meta-externalagent",
    "FacebookBot",
    "cohere-ai",
    "DuckAssistBot",
    "Bytespider",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      {
        userAgent: searchAndAiAgents,
        allow: "/",
      },
    ],
    sitemap: [`${base}/sitemap.xml`],
    host,
  };
}
