import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import middleware from "../../middleware";
import notFoundHandler from "../../api/not-found";
import apiV1Handler from "../../api/v1";
import { prefersJson, prefersMarkdown } from "../lib/agent-http";
import { renderHomepageMarkdown, renderNotFoundMarkdown } from "../lib/agent-markdown";
import { buildOpenApiSpec } from "../lib/openapi-spec";

const ROOT = resolve(import.meta.dirname, "../..");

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

describe("Agent-friendly 404 handler", () => {
  it("returns HTTP 404 with Markdown body and discovery links for Accept: text/markdown", async () => {
    const req = new Request(
      "https://jmeter.ai/api/not-found?__path=/__ora-404-probe-bp1y6xtr",
      { headers: { Accept: "text/markdown" } },
    );
    const res = notFoundHandler.fetch(req);
    const body = await res.text();

    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("text/markdown");
    expect(res.headers.get("vary")).toBe("Accept");
    expect(body.length).toBeGreaterThanOrEqual(20);
    expect(body).toContain("/__ora-404-probe-bp1y6xtr");
    expect(body).toContain("https://jmeter.ai/llms.txt");
    expect(body).toContain("https://jmeter.ai/sitemap-index.xml");
    expect(body).toContain("https://jmeter.ai/openapi.json");
  });

  it("returns structured JSON 404 for unknown /api paths", async () => {
    const req = new Request("https://jmeter.ai/api/not-found?__path=/api/unknown");
    const res = notFoundHandler.fetch(req);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("application/json");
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
    expect(renderNotFoundMarkdown("/missing")).toContain("# 404 Not Found");
  });
});

describe("Public JSON API (/api/v1) and structured JSON errors", () => {
  it("returns health metadata", async () => {
    const res = apiV1Handler.fetch(new Request("https://jmeter.ai/api/v1/health"));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(data.status).toBe("ok");
    expect(data.openapi).toBe("https://jmeter.ai/openapi.json");
  });

  it("returns products list and single product detail", async () => {
    const listRes = apiV1Handler.fetch(new Request("https://jmeter.ai/api/v1/products"));
    const list = await listRes.json();
    expect(listRes.status).toBe(200);
    expect(list.count).toBeGreaterThan(0);

    const detailRes = apiV1Handler.fetch(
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
      const res = apiV1Handler.fetch(new Request(`https://jmeter.ai${path}`));
      const body = await res.json();

      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(body.error.code).toBe(expectedCode);
      expect(body.error.status).toBe(404);
      expect(body.error.message).toBeTruthy();
      expect(body.error.hint).toBeTruthy();
      expect(body.error.docs).toBe("https://jmeter.ai/openapi.json");
    }
  });

  it("returns structured JSON 400 for invalid challenge day and 200 for valid day", async () => {
    const okRes = apiV1Handler.fetch(new Request("https://jmeter.ai/api/v1/challenge/1"));
    expect(okRes.status).toBe(200);
    expect((await okRes.json()).day).toBe(1);

    const badRes = apiV1Handler.fetch(new Request("https://jmeter.ai/api/v1/challenge/999"));
    const badBody = await badRes.json();
    expect(badRes.status).toBe(400);
    expect(badBody.error.code).toBe("INVALID_PARAMETER");
    expect(badBody.error.hint).toContain("1 and 30");
  });

  it("returns structured JSON 405 for unsupported HTTP methods", async () => {
    const res = apiV1Handler.fetch(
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

describe("Machine-readable specs, catalog, and Vercel routing config", () => {
  it("produces a valid OpenAPI 3.1.0 specification", () => {
    const spec = buildOpenApiSpec();
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/api/v1/health"]).toBeDefined();
    expect(spec.paths["/api/v1/products"]).toBeDefined();
    expect(spec.paths["/api/v1/products/{id}"]).toBeDefined();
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

  it("links OpenAPI and API catalog from llms.txt and ai-agent.json", () => {
    const llms = readFileSync(resolve(ROOT, "public/llms.txt"), "utf-8");
    expect(llms).toContain("https://jmeter.ai/openapi.json");
    expect(llms).toContain("https://jmeter.ai/.well-known/api-catalog");

    const agent = JSON.parse(
      readFileSync(resolve(ROOT, "public/.well-known/ai-agent.json"), "utf-8"),
    );
    expect(agent.endpoints.openapi).toBe("https://jmeter.ai/openapi.json");
    expect(agent.endpoints.api_catalog).toBe("https://jmeter.ai/.well-known/api-catalog");
  });

  it("configures vercel.json with Vary: Accept and Markdown/API rewrites", () => {
    const vercel = JSON.parse(readFileSync(resolve(ROOT, "vercel.json"), "utf-8"));
    const rootHeaderRule = vercel.headers.find((h: { source: string }) => h.source === "/");
    expect(rootHeaderRule.headers).toContainEqual({ key: "Vary", value: "Accept" });
    expect(vercel.rewrites.some((r: { destination: string }) => r.destination.includes("/api/v1"))).toBe(true);
    expect(vercel.rewrites.some((r: { destination: string }) => r.destination.includes("/api/not-found"))).toBe(true);
  });
});
