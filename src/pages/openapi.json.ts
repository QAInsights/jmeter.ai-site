import type { APIRoute } from "astro";
import { buildOpenApiSpec } from "../lib/openapi-spec";

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(buildOpenApiSpec(), null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/openapi+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
