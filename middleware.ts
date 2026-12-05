import { markdownResponse, prefersMarkdown } from "./src/lib/agent-http";
import { renderHomepageMarkdown } from "./src/lib/agent-markdown";

export const config = {
  matcher: ["/", "/index.html"],
};

export default function middleware(request: Request): Response {
  const accept = request.headers.get("accept");

  if (prefersMarkdown(accept)) {
    if (request.method === "HEAD") {
      return new Response(null, {
        status: 200,
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          Vary: "Accept",
          "Cache-Control": "public, max-age=0, must-revalidate",
        },
      });
    }

    return markdownResponse(renderHomepageMarkdown(), 200);
  }

  return new Response(null, {
    headers: {
      "x-middleware-next": "1",
    },
  });
}
