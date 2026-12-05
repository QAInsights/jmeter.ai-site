import { products, siteConfig } from "../data/products";
import { calculators } from "../data/calculators";
import { promptCategories } from "../data/prompts";
import { challengeDays, challengeMeta } from "../data/challenge";
import { buildJsonError, jsonResponse } from "./agent-http";

const SITE_URL = siteConfig.url.replace(/\/$/, "");

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
};

function resolveSubpath(url: URL): string {
  const rewritten = url.searchParams.get("__path");
  if (rewritten !== null) {
    return rewritten.replace(/^\/+|\/+$/g, "");
  }
  const stripped = url.pathname.replace(/^\/api\/v1\/?/, "");
  return stripped.replace(/^\/+|\/+$/g, "");
}

function productSummary(p: (typeof products)[number]) {
  return {
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    description: p.description,
    url: p.externalUrl ?? `${SITE_URL}/products/${p.id}/`,
    github: p.github,
    featureCount: p.features.length,
  };
}

function calculatorSummary(c: (typeof calculators)[number]) {
  return {
    id: c.id,
    name: c.name,
    tagline: c.tagline,
    formula: c.formula,
    url: `${SITE_URL}/calculators/${c.id}/`,
  };
}

function routeGet(segments: string[], fullPath: string): Response {
  const [resource, rawId, ...extra] = segments;

  if (!resource || resource === "health") {
    if (rawId) {
      return jsonResponse(
        buildJsonError({
          status: 404,
          code: "NOT_FOUND",
          message: `Unknown endpoint '${fullPath}'.`,
          hint: "Use GET /api/v1/health or inspect https://jmeter.ai/openapi.json.",
          path: fullPath,
        }),
        404,
        CORS_HEADERS,
      );
    }
    return jsonResponse(
      {
        status: "ok",
        service: "jmeter.ai",
        version: "1.0.0",
        openapi: `${SITE_URL}/openapi.json`,
        apiCatalog: `${SITE_URL}/.well-known/api-catalog`,
        llmsTxt: `${SITE_URL}/llms.txt`,
      },
      200,
      CORS_HEADERS,
    );
  }

  if (extra.length > 0) {
    return jsonResponse(
      buildJsonError({
        status: 404,
        code: "NOT_FOUND",
        message: `Unknown API path '${fullPath}'.`,
        hint: "Inspect the OpenAPI specification at https://jmeter.ai/openapi.json for supported paths.",
        path: fullPath,
      }),
      404,
      CORS_HEADERS,
    );
  }

  if (resource === "products") {
    if (!rawId) {
      return jsonResponse(
        { count: products.length, items: products.map(productSummary) },
        200,
        CORS_HEADERS,
      );
    }
    const found = products.find((p) => p.id === rawId);
    if (!found) {
      return jsonResponse(
        buildJsonError({
          status: 404,
          code: "PRODUCT_NOT_FOUND",
          message: `Product '${rawId}' was not found.`,
          hint: `Fetch GET ${SITE_URL}/api/v1/products to list valid product IDs.`,
          path: fullPath,
        }),
        404,
        CORS_HEADERS,
      );
    }
    return jsonResponse(
      {
        ...productSummary(found),
        features: found.features,
        installation: found.installation,
        faqs: found.faqs ?? [],
      },
      200,
      CORS_HEADERS,
    );
  }

  if (resource === "calculators") {
    if (!rawId) {
      return jsonResponse(
        { count: calculators.length, items: calculators.map(calculatorSummary) },
        200,
        CORS_HEADERS,
      );
    }
    const found = calculators.find((c) => c.id === rawId);
    if (!found) {
      return jsonResponse(
        buildJsonError({
          status: 404,
          code: "CALCULATOR_NOT_FOUND",
          message: `Calculator '${rawId}' was not found.`,
          hint: `Fetch GET ${SITE_URL}/api/v1/calculators to list valid calculator IDs.`,
          path: fullPath,
        }),
        404,
        CORS_HEADERS,
      );
    }
    return jsonResponse(
      {
        ...calculatorSummary(found),
        formulaTerms: found.formulaTerms,
        explainer: found.explainer,
        fields: found.fields,
        faqs: found.faqs,
      },
      200,
      CORS_HEADERS,
    );
  }

  if (resource === "prompts") {
    if (!rawId) {
      return jsonResponse(
        {
          count: promptCategories.length,
          items: promptCategories.map((cat) => ({
            id: cat.id,
            label: cat.label,
            promptCount: cat.prompts.length,
            url: `${SITE_URL}/prompts/${cat.id}/`,
          })),
        },
        200,
        CORS_HEADERS,
      );
    }
    const found = promptCategories.find((c) => c.id === rawId);
    if (!found) {
      return jsonResponse(
        buildJsonError({
          status: 404,
          code: "PROMPT_CATEGORY_NOT_FOUND",
          message: `Prompt category '${rawId}' was not found.`,
          hint: `Fetch GET ${SITE_URL}/api/v1/prompts to list valid category IDs.`,
          path: fullPath,
        }),
        404,
        CORS_HEADERS,
      );
    }
    return jsonResponse(
      {
        id: found.id,
        label: found.label,
        url: `${SITE_URL}/prompts/${found.id}/`,
        prompts: found.prompts,
      },
      200,
      CORS_HEADERS,
    );
  }

  if (resource === "challenge") {
    if (!rawId) {
      return jsonResponse(
        {
          title: `${challengeMeta.heading} — ${challengeMeta.highlight}`,
          count: challengeDays.length,
          phases: challengeMeta.phases.map(({ key, label, range }) => ({ key, label, range })),
          items: challengeDays.map((d) => ({
            day: d.day,
            phase: d.phase,
            title: d.title,
            objective: d.objective,
            url: `${SITE_URL}/challenge/day-${d.day}/`,
          })),
        },
        200,
        CORS_HEADERS,
      );
    }
    const dayNum = Number(rawId.replace(/^day-/i, ""));
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 30) {
      return jsonResponse(
        buildJsonError({
          status: 400,
          code: "INVALID_PARAMETER",
          message: `Invalid challenge day '${rawId}'. Expected an integer from 1 to 30.`,
          hint: "Pass a day number between 1 and 30, e.g. GET /api/v1/challenge/1.",
          path: fullPath,
        }),
        400,
        CORS_HEADERS,
      );
    }
    const found = challengeDays.find((d) => d.day === dayNum);
    if (!found) {
      return jsonResponse(
        buildJsonError({
          status: 404,
          code: "CHALLENGE_DAY_NOT_FOUND",
          message: `Challenge day ${dayNum} was not found.`,
          hint: `Fetch GET ${SITE_URL}/api/v1/challenge to list all available challenge days.`,
          path: fullPath,
        }),
        404,
        CORS_HEADERS,
      );
    }
    return jsonResponse(
      {
        ...found,
        url: `${SITE_URL}/challenge/day-${found.day}/`,
      },
      200,
      CORS_HEADERS,
    );
  }

  return jsonResponse(
    buildJsonError({
      status: 404,
      code: "NOT_FOUND",
      message: `Unknown API resource '${resource}'.`,
      hint: "Available resources are: health, products, calculators, prompts, challenge. See https://jmeter.ai/openapi.json.",
      path: fullPath,
    }),
    404,
    CORS_HEADERS,
  );
}

export function handleApiV1(request: Request): Response {
  const url = new URL(request.url);
  const subpath = resolveSubpath(url);
  const fullPath = subpath ? `/api/v1/${subpath}` : "/api/v1";

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonResponse(
      buildJsonError({
        status: 405,
        code: "METHOD_NOT_ALLOWED",
        message: `HTTP method '${request.method}' is not supported on '${fullPath}'.`,
        hint: "This is a read-only public catalog API. Use GET or HEAD requests.",
        path: fullPath,
      }),
      405,
      { ...CORS_HEADERS, Allow: "GET, HEAD, OPTIONS" },
    );
  }

  const segments = subpath ? subpath.split("/").filter(Boolean) : [];
  const response = routeGet(segments, fullPath);

  if (request.method === "HEAD") {
    return new Response(null, { status: response.status, headers: response.headers });
  }

  return response;
}
