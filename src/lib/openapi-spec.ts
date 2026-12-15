import { siteConfig } from "../data/products";

const SITE_URL = siteConfig.url.replace(/\/$/, "");

export function buildOpenApiSpec() {
  const errorRef = { $ref: "#/components/schemas/ErrorResponse" };

  return {
    openapi: "3.1.0",
    info: {
      title: "JMeter.AI Public Catalog API",
      version: "1.0.0",
      description:
        "Read-only JSON catalog for Feather Wand (the JMeter AI Agent), other Apache JMeter plugins, performance testing calculators, AI prompt templates, and the 30-Day Performance Testing Challenge. Rate limit: 60 requests per 60-second window per client, advertised via RFC RateLimit headers (RateLimit-Policy, RateLimit, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset) and Retry-After on HTTP 429.",
      contact: {
        name: "JMeter.AI (QAInsights)",
        url: SITE_URL,
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: SITE_URL,
        description: "Production",
      },
    ],
    tags: [
      { name: "Health", description: "Service health and discovery metadata" },
      { name: "Products", description: "JMeter.AI plugins and tools for Apache JMeter" },
      { name: "Calculators", description: "Performance testing sizing calculators" },
      { name: "Prompts", description: "AI prompt templates for performance engineering" },
      { name: "Challenge", description: "30-Day Performance Testing Challenge scenarios" },
    ],
    paths: {
      "/api/v1/health": {
        get: {
          tags: ["Health"],
          operationId: "getHealth",
          summary: "Check API health and discovery links",
          responses: {
            "200": {
              description: "API is healthy",
              headers: {
                "RateLimit-Policy": { $ref: "#/components/headers/RateLimitPolicy" },
                RateLimit: { $ref: "#/components/headers/RateLimit" },
                "RateLimit-Limit": { $ref: "#/components/headers/RateLimitLimit" },
                "RateLimit-Remaining": { $ref: "#/components/headers/RateLimitRemaining" },
                "RateLimit-Reset": { $ref: "#/components/headers/RateLimitReset" },
              },
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["status", "service", "version", "openapi"],
                    properties: {
                      status: { type: "string", const: "ok" },
                      service: { type: "string", example: "jmeter.ai" },
                      version: { type: "string", example: "1.0.0" },
                      openapi: { type: "string", format: "uri" },
                      apiCatalog: { type: "string", format: "uri" },
                      llmsTxt: { type: "string", format: "uri" },
                    },
                  },
                },
              },
            },
            "429": { $ref: "#/components/responses/RateLimitExceeded" },
          },
        },
      },
      "/api/v1/products": {
        get: {
          tags: ["Products"],
          operationId: "listProducts",
          summary: "List all JMeter.AI products and Apache JMeter plugins",
          responses: {
            "200": {
              description: "List of JMeter.AI products",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["count", "items"],
                    properties: {
                      count: { type: "integer" },
                      items: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ProductSummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/products/{id}": {
        get: {
          tags: ["Products"],
          operationId: "getProductById",
          summary: "Get detailed information for a specific JMeter.AI product",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Product slug identifier (e.g. feather-wand, super-key, prism)",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Product details",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProductDetail" },
                },
              },
            },
            "404": {
              description: "Product not found",
              content: { "application/json": { schema: errorRef } },
            },
          },
        },
      },
      "/api/v1/calculators": {
        get: {
          tags: ["Calculators"],
          operationId: "listCalculators",
          summary: "List all performance testing calculators",
          responses: {
            "200": {
              description: "List of calculators",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["count", "items"],
                    properties: {
                      count: { type: "integer" },
                      items: {
                        type: "array",
                        items: { $ref: "#/components/schemas/CalculatorSummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/calculators/{id}": {
        get: {
          tags: ["Calculators"],
          operationId: "getCalculatorById",
          summary: "Get formula, inputs, and FAQs for a specific calculator",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Calculator ID (e.g. virtual-users, pacing, test-data, load-generator, bandwidth)",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Calculator details",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/CalculatorDetail" },
                },
              },
            },
            "404": {
              description: "Calculator not found",
              content: { "application/json": { schema: errorRef } },
            },
          },
        },
      },
      "/api/v1/prompts": {
        get: {
          tags: ["Prompts"],
          operationId: "listPromptCategories",
          summary: "List all performance engineering AI prompt categories",
          responses: {
            "200": {
              description: "List of prompt categories",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["count", "items"],
                    properties: {
                      count: { type: "integer" },
                      items: {
                        type: "array",
                        items: { $ref: "#/components/schemas/PromptCategorySummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/prompts/{category}": {
        get: {
          tags: ["Prompts"],
          operationId: "getPromptCategory",
          summary: "Get all prompt templates in a category",
          parameters: [
            {
              name: "category",
              in: "path",
              required: true,
              description: "Prompt category slug (e.g. test-planning, jmeter-scripts, correlation)",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Prompt category details and templates",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PromptCategoryDetail" },
                },
              },
            },
            "404": {
              description: "Prompt category not found",
              content: { "application/json": { schema: errorRef } },
            },
          },
        },
      },
      "/api/v1/challenge": {
        get: {
          tags: ["Challenge"],
          operationId: "listChallengeDays",
          summary: "List all 30 days of the Performance Testing Challenge",
          responses: {
            "200": {
              description: "Challenge overview and days",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["title", "count", "items"],
                    properties: {
                      title: { type: "string" },
                      count: { type: "integer" },
                      items: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ChallengeDaySummary" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/v1/challenge/{day}": {
        get: {
          tags: ["Challenge"],
          operationId: "getChallengeDay",
          summary: "Get a single day from the 30-Day Performance Testing Challenge",
          parameters: [
            {
              name: "day",
              in: "path",
              required: true,
              description: "Challenge day number (1–30)",
              schema: { type: "integer", minimum: 1, maximum: 30 },
            },
          ],
          responses: {
            "200": {
              description: "Challenge day details",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ChallengeDayDetail" },
                },
              },
            },
            "400": {
              description: "Invalid day parameter",
              content: { "application/json": { schema: errorRef } },
            },
            "404": {
              description: "Challenge day not found",
              content: { "application/json": { schema: errorRef } },
            },
          },
        },
      },
    },
    components: {
      headers: {
        RateLimitPolicy: {
          description: "IETF RateLimit-Policy header (e.g. '\"default\";q=60;w=60')",
          schema: { type: "string" },
        },
        RateLimit: {
          description: "IETF RateLimit quota status header (e.g. '\"default\";r=59;t=60')",
          schema: { type: "string" },
        },
        RateLimitLimit: {
          description: "Maximum requests allowed in the current window",
          schema: { type: "integer", example: 60 },
        },
        RateLimitRemaining: {
          description: "Remaining requests in the current window",
          schema: { type: "integer", example: 59 },
        },
        RateLimitReset: {
          description: "Seconds until the current rate-limit window resets",
          schema: { type: "integer", example: 60 },
        },
        RetryAfter: {
          description: "Seconds to wait before retrying after HTTP 429",
          schema: { type: "integer", example: 60 },
        },
      },
      responses: {
        RateLimitExceeded: {
          description: "Rate limit exceeded; retry after the Retry-After interval",
          headers: {
            "Retry-After": { $ref: "#/components/headers/RetryAfter" },
            "RateLimit-Policy": { $ref: "#/components/headers/RateLimitPolicy" },
            RateLimit: { $ref: "#/components/headers/RateLimit" },
            "RateLimit-Limit": { $ref: "#/components/headers/RateLimitLimit" },
            "RateLimit-Remaining": { $ref: "#/components/headers/RateLimitRemaining" },
            "RateLimit-Reset": { $ref: "#/components/headers/RateLimitReset" },
          },
          content: {
            "application/json": {
              schema: errorRef,
            },
          },
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["error"],
          properties: {
            error: {
              type: "object",
              required: ["code", "message", "status", "hint", "docs"],
              properties: {
                code: { type: "string", example: "NOT_FOUND" },
                message: { type: "string", example: "The requested resource was not found." },
                status: { type: "integer", example: 404 },
                hint: { type: "string", example: "Inspect https://jmeter.ai/openapi.json for available endpoints." },
                path: { type: "string", example: "/api/v1/unknown" },
                docs: { type: "string", format: "uri", example: `${SITE_URL}/openapi.json` },
              },
            },
          },
        },
        ProductSummary: {
          type: "object",
          required: ["id", "name", "tagline", "description", "url"],
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            tagline: { type: "string" },
            description: { type: "string" },
            url: { type: "string", format: "uri" },
            github: { type: "string", format: "uri" },
            featureCount: { type: "integer" },
          },
        },
        ProductDetail: {
          allOf: [
            { $ref: "#/components/schemas/ProductSummary" },
            {
              type: "object",
              properties: {
                features: { type: "array", items: { type: "object" } },
                installation: { type: "array", items: { type: "object" } },
                faqs: { type: "array", items: { type: "object" } },
              },
            },
          ],
        },
        CalculatorSummary: {
          type: "object",
          required: ["id", "name", "tagline", "formula", "url"],
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            tagline: { type: "string" },
            formula: { type: "string" },
            url: { type: "string", format: "uri" },
          },
        },
        CalculatorDetail: {
          allOf: [
            { $ref: "#/components/schemas/CalculatorSummary" },
            {
              type: "object",
              properties: {
                formulaTerms: { type: "array", items: { type: "object" } },
                explainer: { type: "array", items: { type: "string" } },
                fields: { type: "array", items: { type: "object" } },
                faqs: { type: "array", items: { type: "object" } },
              },
            },
          ],
        },
        PromptCategorySummary: {
          type: "object",
          required: ["id", "label", "promptCount", "url"],
          properties: {
            id: { type: "string" },
            label: { type: "string" },
            promptCount: { type: "integer" },
            url: { type: "string", format: "uri" },
          },
        },
        PromptCategoryDetail: {
          type: "object",
          required: ["id", "label", "url", "prompts"],
          properties: {
            id: { type: "string" },
            label: { type: "string" },
            url: { type: "string", format: "uri" },
            prompts: {
              type: "array",
              items: {
                type: "object",
                required: ["id", "title", "body"],
                properties: {
                  id: { type: "string" },
                  title: { type: "string" },
                  body: { type: "string" },
                },
              },
            },
          },
        },
        ChallengeDaySummary: {
          type: "object",
          required: ["day", "phase", "title", "objective", "url"],
          properties: {
            day: { type: "integer" },
            phase: { type: "string" },
            title: { type: "string" },
            objective: { type: "string" },
            url: { type: "string", format: "uri" },
          },
        },
        ChallengeDayDetail: {
          allOf: [
            { $ref: "#/components/schemas/ChallengeDaySummary" },
            {
              type: "object",
              properties: {
                scenario: { type: "string" },
                metrics: { type: "array", items: { type: "string" } },
                aha: { type: "string" },
                reflection: { type: "string" },
                deliverable: { type: "string" },
                solution: { type: "string" },
              },
            },
          ],
        },
      },
    },
  };
}
