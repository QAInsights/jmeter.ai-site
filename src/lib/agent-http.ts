export interface JsonErrorPayload {
  error: {
    code: string;
    message: string;
    status: number;
    hint: string;
    path?: string;
    docs: string;
  };
}

export interface JsonErrorOptions {
  status: number;
  code: string;
  message: string;
  hint: string;
  path?: string;
  docs?: string;
}

const DEFAULT_DOCS_URL = "https://jmeter.ai/openapi.json";

interface ParsedMediaRange {
  type: string;
  q: number;
  specificity: number;
}

function parseAcceptHeader(acceptHeader: string | null | undefined): ParsedMediaRange[] {
  if (!acceptHeader || !acceptHeader.trim()) {
    return [];
  }

  return acceptHeader
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [rawType, ...params] = part.split(";").map((segment) => segment.trim());
      const type = rawType.toLowerCase();
      let q = 1;

      for (const param of params) {
        const [key, value] = param.split("=").map((segment) => segment.trim());
        if (key?.toLowerCase() === "q" && value !== undefined) {
          const parsed = Number.parseFloat(value);
          if (!Number.isNaN(parsed)) {
            q = Math.min(1, Math.max(0, parsed));
          }
        }
      }

      const specificity = type === "*/*" ? 0 : type.endsWith("/*") ? 1 : 2;
      return { type, q, specificity };
    });
}

function qualityForType(ranges: ParsedMediaRange[], target: string): number {
  const [targetMain] = target.split("/");
  let bestQ = 0;
  let bestSpecificity = -1;

  for (const range of ranges) {
    const matches =
      range.type === target ||
      range.type === `${targetMain}/*` ||
      range.type === "*/*";

    if (!matches) continue;

    if (range.specificity > bestSpecificity || (range.specificity === bestSpecificity && range.q > bestQ)) {
      bestSpecificity = range.specificity;
      bestQ = range.q;
    }
  }

  return bestQ;
}

/**
 * Returns true when the client explicitly asks for `text/markdown` and
 * prefers it at least as much as `text/html`.
 */
export function prefersMarkdown(acceptHeader: string | null | undefined): boolean {
  const ranges = parseAcceptHeader(acceptHeader);
  const explicitMarkdown = ranges.find((r) => r.type === "text/markdown");
  if (!explicitMarkdown || explicitMarkdown.q <= 0) {
    return false;
  }

  const htmlQ = qualityForType(ranges, "text/html");
  return explicitMarkdown.q >= htmlQ;
}

/**
 * Returns true when the client explicitly asks for `application/json` and
 * prefers it over `text/html` and `text/markdown`.
 */
export function prefersJson(acceptHeader: string | null | undefined): boolean {
  const ranges = parseAcceptHeader(acceptHeader);
  const explicitJson = ranges.find((r) => r.type === "application/json");
  if (!explicitJson || explicitJson.q <= 0) {
    return false;
  }

  const htmlQ = qualityForType(ranges, "text/html");
  const mdQ = qualityForType(ranges, "text/markdown");
  return explicitJson.q >= htmlQ && explicitJson.q >= mdQ;
}

export function buildJsonError(options: JsonErrorOptions): JsonErrorPayload {
  const { status, code, message, hint, path, docs = DEFAULT_DOCS_URL } = options;
  return {
    error: {
      code,
      message,
      status,
      hint,
      ...(path ? { path } : {}),
      docs,
    },
  };
}

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status >= 400 ? "no-store" : "public, max-age=300",
      ...extraHeaders,
    },
  });
}

export function markdownResponse(
  markdown: string,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(markdown, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": status >= 400 ? "no-store" : "public, max-age=0, must-revalidate",
      ...extraHeaders,
    },
  });
}
