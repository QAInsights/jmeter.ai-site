import { handleApiV1 } from "../src/lib/api-router";

export const config = {
  runtime: "edge",
};

export default function handler(request: Request): Response {
  return handleApiV1(request);
}
