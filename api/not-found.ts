import {
  buildJsonError,
  jsonResponse,
  markdownResponse,
  prefersJson,
  prefersMarkdown,
} from "../src/lib/agent-http";
import { renderNotFoundMarkdown } from "../src/lib/agent-markdown";
import { evaluateRateLimit } from "../src/lib/rate-limit";

export const config = {
  runtime: "edge",
};

export function handleNotFound(request: Request): Response {
  const url = new URL(request.url);
  const rawPath = url.searchParams.get("__path") ?? url.pathname;
  const requestedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const accept = request.headers.get("accept");

  const isApiPath = requestedPath === "/api" || requestedPath.startsWith("/api/");

  if (isApiPath || (prefersJson(accept) && !prefersMarkdown(accept))) {
    const rateLimit = evaluateRateLimit(request);
    return jsonResponse(
      buildJsonError({
        status: 404,
        code: "NOT_FOUND",
        message: `The requested resource '${requestedPath}' was not found.`,
        hint: "Check available endpoints in the OpenAPI specification at https://jmeter.ai/openapi.json or site resources at https://jmeter.ai/llms.txt.",
        path: requestedPath,
      }),
      404,
      { Vary: "Accept", ...rateLimit.headers },
    );
  }

  return markdownResponse(renderNotFoundMarkdown(requestedPath), 404);
}

export default function handler(request: Request): Response {
  return handleNotFound(request);
}
