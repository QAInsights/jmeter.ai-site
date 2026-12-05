import type { APIRoute } from "astro";
import { renderHomepageMarkdown } from "../lib/agent-markdown";

export const GET: APIRoute = () => {
  return new Response(renderHomepageMarkdown(), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
    },
  });
};
