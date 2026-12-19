import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { products } from "../data/products";

const root = resolve(import.meta.dirname, "../..");
const suite = readFileSync(resolve(root, "src/components/ProductSuite.astro"), "utf-8");

describe("ProductSuite architectural grid", () => {
  it("packs all products cleanly into a 3-column desktop and 2-column tablet grid", () => {
    expect(products.length % 3).toBe(0);
    expect(products.length % 2).toBe(0);
  });

  it("labels docs.jmeter.ai as Docs and plugins.jmeter.ai as PerfAtlas", () => {
    const docs = products.find((p) => p.id === "docs");
    const perfAtlas = products.find((p) => p.id === "plugins");
    expect(docs?.name).toBe("Docs");
    expect(perfAtlas?.name).toBe("PerfAtlas");
    expect(suite).toContain('"Docs"');
    expect(suite).toContain('"DIRECTORY"');
  });

  it("preserves filtering hooks, analytics tracking, and Horizon static-hover underline rules", () => {
    expect(suite).toContain("data-product-filter");
    expect(suite).toContain("data-product-card");
    expect(suite).toContain("data-product-type");
    expect(suite).toContain("group-hover:underline");
    expect(suite).toContain("vf-focus");
    expect(suite).toContain("prefers-reduced-motion: reduce");
    expect(suite).toContain("bg-(--panel)");
  });
});
