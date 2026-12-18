import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const cta = readFileSync(resolve(root, "src/components/P95BenchCta.astro"), "utf-8");
const homepage = readFileSync(resolve(root, "src/pages/index.astro"), "utf-8");

describe("Homepage P95 Bench CTA", () => {
  it("renders below Hero and above ProductSuite on the homepage", () => {
    const heroIndex = homepage.indexOf("<Hero />");
    const ctaIndex = homepage.indexOf("<P95BenchCta />");
    const suiteIndex = homepage.indexOf("<ProductSuite />");
    expect(heroIndex).toBeGreaterThan(-1);
    expect(ctaIndex).toBeGreaterThan(heroIndex);
    expect(suiteIndex).toBeGreaterThan(ctaIndex);
  });

  it("links to p95.qainsights.com with accessible labeling and CTA tracking", () => {
    expect(cta).toContain("https://p95.qainsights.com/");
    expect(cta).toContain("Not sure which model to use in JMeter?");
    expect(cta).toContain('data-cta="p95-bench"');
    expect(cta).toContain('target="_blank"');
    expect(cta).toContain('rel="noopener noreferrer"');
  });
});
