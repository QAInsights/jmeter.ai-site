import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import middleware from "../../middleware";
import notFoundHandler, { config as notFoundConfig } from "../../api/not-found";
import apiV1Handler, { config as apiV1Config } from "../../api/v1";
import { prefersJson, prefersMarkdown } from "../lib/agent-http";
import { renderHomepageMarkdown, renderNotFoundMarkdown } from "../lib/agent-markdown";
import { handleApiV1 } from "../lib/api-router";
import { buildOpenApiSpec } from "../lib/openapi-spec";
import { resetRateLimitStore } from "../lib/rate-limit";

const ROOT = resolve(import.meta.dirname, "../..");

beforeEach(() => {
  resetRateLimitStore();
});

describe("Accept header content negotiation", () => {
  it("prefers Markdown when explicitly requested", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html;q=0.8")).toBe(true);
    expect(prefersMarkdown("text/markdown; charset=utf-8")).toBe(true);
  });

  it("keeps HTML for browsers and wildcards", () => {
    expect(prefersMarkdown("text/html")).toBe(false);
    expect(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")).toBe(false);
    expect(prefersMarkdown("*/*")).toBe(false);
    expect(prefersMarkdown(null)).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.5")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
  });

  it("detects JSON preference accurately", () => {
    expect(prefersJson("application/json")).toBe(true);
    expect(prefersJson("text/html")).toBe(false);
    expect(prefersJson("text/markdown")).toBe(false);
  });
});

describe("Homepage Markdown middleware", () => {
  it("serves Markdown with Vary: Accept when Accept: text/markdown is sent", async () => {
    const req = new Request("https://jmeter.ai/", {
      headers: { Accept: "text/markdown" },
    });
    const res = middleware(req);
    const body = await res.text();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/markdown");
    expect(res.headers.get("vary")).toBe("Accept");
    expect(body.length).toBeGreaterThan(200);
    expect(body).toContain("# JMeter.AI");
    expect(body).toContain("https://jmeter.ai/openapi.json");
    expect(body).toContain("https://jmeter.ai/llms.txt");
    for (const path of [
      "design", "security", "jmeter-auto-correlation", "jmeter-ollama",
      "jmeter-chatgpt", "jmeter-claude-code", "jmeter-mcp-server",
    ]) {
      expect(body).toContain(`https://jmeter.ai/${path}/`);
    }
  });

  it("passes through to static HTML for Accept: text/html", () => {
    const req = new Request("https://jmeter.ai/", {
      headers: { Accept: "text/html" },
    });
    const res = middleware(req);

    expect(res.headers.get("x-middleware-next")).toBe("1");
  });

  it("supports HEAD requests for Markdown homepage", async () => {
    const req = new Request("https://jmeter.ai/", {
      method: "HEAD",
      headers: { Accept: "text/markdown" },
    });
    const res = middleware(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/markdown");
    expect(res.headers.get("vary")).toBe("Accept");
    expect(await res.text()).toBe("");
  });
});

describe("Agent-friendly 404 Edge handler", () => {
  it("runs on Vercel Edge runtime", () => {
    expect(notFoundConfig.runtime).toBe("edge");
    expect(apiV1Config.runtime).toBe("edge");
  });

  it("returns HTTP 404 with Markdown body and discovery links for Accept: text/markdown", async () => {
    const req = new Request(
      "https://jmeter.ai/api/not-found?__path=/__ora-404-probe-rnmo1nmg",
      { headers: { Accept: "text/markdown" } },
    );
    const res = notFoundHandler(req);
    const body = await res.text();

    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("text/markdown");
    expect(res.headers.get("vary")).toBe("Accept");
    expect(body.length).toBeGreaterThanOrEqual(20);
    expect(body).toContain("/__ora-404-probe-rnmo1nmg");
    expect(body).toContain("https://jmeter.ai/llms.txt");
    expect(body).toContain("https://jmeter.ai/sitemap-index.xml");
    expect(body).toContain("https://jmeter.ai/openapi.json");
  });

  it("returns structured JSON 404 with rate-limit headers for unknown /api paths", async () => {
    const req = new Request("https://jmeter.ai/api/not-found?__path=/api/unknown");
    const res = notFoundHandler(req);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("ratelimit-limit")).toBe("60");
    expect(res.headers.get("ratelimit-policy")).toContain("q=60;w=60");
    expect(data.error).toMatchObject({
      code: "NOT_FOUND",
      status: 404,
      path: "/api/unknown",
      docs: "https://jmeter.ai/openapi.json",
    });
    expect(data.error.message.length).toBeGreaterThan(10);
    expect(data.error.hint.length).toBeGreaterThan(10);
  });

  it("renders helpful Markdown helpers", () => {
    expect(renderHomepageMarkdown()).toContain("Feather Wand");
    expect(renderHomepageMarkdown()).toContain("https://marketplace.visualstudio.com/items?itemName=qainsights.feather-wand-jmeter");
    expect(renderHomepageMarkdown()).toContain("https://open-vsx.org/extension/qainsights/feather-wand-jmeter");
    expect(renderNotFoundMarkdown("/missing")).toContain("# 404 Not Found");
  });

  it("ships the VS Code extension in machine-readable agent resources", () => {
    const marketplaceUrl = "https://marketplace.visualstudio.com/items?itemName=qainsights.feather-wand-jmeter";
    const openVsxUrl = "https://open-vsx.org/extension/qainsights/feather-wand-jmeter";
    expect(readFileSync(resolve(ROOT, "public/llms.txt"), "utf-8")).toContain(marketplaceUrl);
    expect(readFileSync(resolve(ROOT, "public/llms.txt"), "utf-8")).toContain(openVsxUrl);
    expect(readFileSync(resolve(ROOT, "public/skill.md"), "utf-8")).toContain(marketplaceUrl);
    expect(readFileSync(resolve(ROOT, "public/skill.md"), "utf-8")).toContain(openVsxUrl);
    expect(readFileSync(resolve(ROOT, "public/agent-instructions.md"), "utf-8")).toContain(marketplaceUrl);
    expect(readFileSync(resolve(ROOT, "public/agent-instructions.md"), "utf-8")).toContain(openVsxUrl);
    const manifest = JSON.parse(readFileSync(resolve(ROOT, "public/.well-known/ai-agent.json"), "utf-8"));
    expect(manifest.tools[0].vscode_extension.marketplace_url).toBe(marketplaceUrl);
    expect(manifest.tools[0].vscode_extension.open_vsx_url).toBe(openVsxUrl);
  });
});

describe("Public JSON API (/api/v1), structured errors, and RFC rate-limit headers", () => {
  it("returns health metadata with standard RFC RateLimit headers", async () => {
    const res = apiV1Handler(new Request("https://jmeter.ai/api/v1/health"));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("ratelimit-policy")).toBe('"default";q=60;w=60');
    expect(res.headers.get("ratelimit")).toMatch(/^"default";r=59;t=\d+$/);
    expect(res.headers.get("ratelimit-limit")).toBe("60");
    expect(res.headers.get("ratelimit-remaining")).toBe("59");
    expect(Number(res.headers.get("ratelimit-reset"))).toBeGreaterThan(0);
    expect(data.status).toBe("ok");
    expect(data.openapi).toBe("https://jmeter.ai/openapi.json");
  });

  it("enforces rate limits with HTTP 429, Retry-After, and structured JSON error", async () => {
    const req = () =>
      new Request("https://jmeter.ai/api/v1/health", {
        headers: { "x-forwarded-for": "203.0.113.10" },
      });

    const first = handleApiV1(req(), { limit: 2, windowSeconds: 60 });
    const second = handleApiV1(req(), { limit: 2, windowSeconds: 60 });
    const third = handleApiV1(req(), { limit: 2, windowSeconds: 60 });
    const body = await third.json();

    expect(first.status).toBe(200);
    expect(first.headers.get("ratelimit-remaining")).toBe("1");
    expect(second.status).toBe(200);
    expect(second.headers.get("ratelimit-remaining")).toBe("0");
    expect(third.status).toBe(429);
    expect(third.headers.get("content-type")).toContain("application/json");
    expect(Number(third.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(third.headers.get("ratelimit-remaining")).toBe("0");
    expect(body.error.code).toBe("RATE_LIMIT_EXCEEDED");
    expect(body.error.hint).toContain("Retry-After");
  });

  it("returns products list and single product detail", async () => {
    const listRes = apiV1Handler(new Request("https://jmeter.ai/api/v1/products"));
    const list = await listRes.json();
    expect(listRes.status).toBe(200);
    expect(list.count).toBeGreaterThan(0);

    const detailRes = apiV1Handler(
      new Request("https://jmeter.ai/api/v1?__path=products/feather-wand"),
    );
    const detail = await detailRes.json();
    expect(detailRes.status).toBe(200);
    expect(detail.id).toBe("feather-wand");
    expect(detail.features.length).toBeGreaterThan(0);
  });

  it("returns structured JSON 404 for unknown product, calculator, or prompt category", async () => {
    for (const [path, expectedCode] of [
      ["/api/v1/products/no-such-product", "PRODUCT_NOT_FOUND"],
      ["/api/v1/calculators/no-such-calc", "CALCULATOR_NOT_FOUND"],
      ["/api/v1/prompts/no-such-category", "PROMPT_CATEGORY_NOT_FOUND"],
      ["/api/v1/unknown-resource", "NOT_FOUND"],
    ] as const) {
      const res = apiV1Handler(new Request(`https://jmeter.ai${path}`));
      const body = await res.json();

      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(res.headers.get("ratelimit-limit")).toBe("60");
      expect(body.error.code).toBe(expectedCode);
      expect(body.error.status).toBe(404);
      expect(body.error.message).toBeTruthy();
      expect(body.error.hint).toBeTruthy();
      expect(body.error.docs).toBe("https://jmeter.ai/openapi.json");
    }
  });

  it("returns structured JSON 400 for invalid challenge day and 200 for valid day", async () => {
    const okRes = apiV1Handler(new Request("https://jmeter.ai/api/v1/challenge/1"));
    expect(okRes.status).toBe(200);
    expect((await okRes.json()).day).toBe(1);

    const badRes = apiV1Handler(new Request("https://jmeter.ai/api/v1/challenge/999"));
    const badBody = await badRes.json();
    expect(badRes.status).toBe(400);
    expect(badBody.error.code).toBe("INVALID_PARAMETER");
    expect(badBody.error.hint).toContain("1 and 30");
  });

  it("returns structured JSON 405 for unsupported HTTP methods", async () => {
    const res = apiV1Handler(
      new Request("https://jmeter.ai/api/v1/products", { method: "POST" }),
    );
    const body = await res.json();

    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, HEAD, OPTIONS");
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(body.error.code).toBe("METHOD_NOT_ALLOWED");
    expect(body.error.hint).toBeTruthy();
  });
});

describe("Machine-readable specs, agent instructions, trust pages, and Vercel config", () => {
  it("produces a valid OpenAPI 3.1.0 specification with rate-limit headers documented", () => {
    const spec = buildOpenApiSpec();
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/api/v1/health"]).toBeDefined();
    expect(spec.paths["/api/v1/products"]).toBeDefined();
    expect(spec.components.headers.RateLimitPolicy).toBeDefined();
    expect(spec.components.headers.RetryAfter).toBeDefined();
    expect(spec.components.responses.RateLimitExceeded).toBeDefined();
    expect(spec.components.schemas.ErrorResponse).toBeDefined();
  });

  it("publishes a valid RFC 9727 api-catalog linking OpenAPI and health", () => {
    const catalog = JSON.parse(
      readFileSync(resolve(ROOT, "public/.well-known/api-catalog"), "utf-8"),
    );
    expect(Array.isArray(catalog.linkset)).toBe(true);
    const entry = catalog.linkset[0];
    expect(entry.anchor).toBe("https://jmeter.ai/api/v1");
    expect(entry["service-desc"][0].href).toBe("https://jmeter.ai/openapi.json");
    expect(entry["service-doc"][0].href).toBe("https://jmeter.ai/llms.txt");
    expect(entry.status[0].href).toBe("https://jmeter.ai/api/v1/health");
  });

  it("includes when-to-use guidance in llms.txt and dedicated agent-instructions.md", () => {
    const llms = readFileSync(resolve(ROOT, "public/llms.txt"), "utf-8");
    expect(llms).toContain("## When to Use JMeter.AI");
    expect(llms).toContain("https://jmeter.ai/agent-instructions.md");
    expect(llms).toContain("https://jmeter.ai/openapi.json");
    expect(llms).toContain("https://jmeter.ai/.well-known/api-catalog");

    const instructions = readFileSync(resolve(ROOT, "public/agent-instructions.md"), "utf-8");
    expect(instructions).toContain("## When to Use This");
    expect(instructions).toContain("## When NOT to Use This");
    expect(instructions).toContain("RateLimit-Limit");

    const agent = JSON.parse(
      readFileSync(resolve(ROOT, "public/.well-known/ai-agent.json"), "utf-8"),
    );
    expect(agent.endpoints.openapi).toBe("https://jmeter.ai/openapi.json");
    expect(agent.endpoints.api_catalog).toBe("https://jmeter.ai/.well-known/api-catalog");
    expect(agent.endpoints.agent_instructions).toBe("https://jmeter.ai/agent-instructions.md");
  });

  it("publishes substantive About, Contact, and Privacy trust anchor pages", () => {
    for (const page of ["src/pages/about.astro", "src/pages/contact.astro", "src/pages/privacy.astro"]) {
      const content = readFileSync(resolve(ROOT, page), "utf-8");
      const plainText = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      expect(plainText.length).toBeGreaterThan(500);
    }
  });

  it("configures vercel.json with Vary: Accept and Markdown/API rewrites", () => {
    const vercel = JSON.parse(readFileSync(resolve(ROOT, "vercel.json"), "utf-8"));
    const rootHeaderRule = vercel.headers.find((h: { source: string }) => h.source === "/");
    expect(rootHeaderRule.headers).toContainEqual({ key: "Vary", value: "Accept" });
    expect(vercel.rewrites.some((r: { destination: string }) => r.destination.includes("/api/v1"))).toBe(true);
    expect(vercel.rewrites.some((r: { destination: string }) => r.destination.includes("/api/not-found"))).toBe(true);
  });
});
