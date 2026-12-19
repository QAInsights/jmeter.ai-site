import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  featherWandCapabilities,
  featherWandConnectorLogos,
  featherWandProviderLogos,
  scopeSvgIds,
} from "../data/feather-wand-logos";

const root = resolve(import.meta.dirname, "../..");
const homepage = readFileSync(resolve(root, "src/pages/index.astro"), "utf-8");
const component = readFileSync(resolve(root, "src/components/FeatherWandCapabilities.astro"), "utf-8");
const footer = readFileSync(resolve(root, "src/components/Footer.astro"), "utf-8");

describe("Feather Wand capabilities grid & logo marquee", () => {
  it("renders on the homepage below P95BenchCta and above ProductSuite", () => {
    const ctaIndex = homepage.indexOf("<P95BenchCta />");
    const capIndex = homepage.indexOf("<FeatherWandCapabilities />");
    const suiteIndex = homepage.indexOf("<ProductSuite />");
    expect(capIndex).toBeGreaterThan(ctaIndex);
    expect(suiteIndex).toBeGreaterThan(capIndex);
  });

  it("includes official provider and connector SVG marks with unique scoped IDs", () => {
    expect(featherWandProviderLogos.map((l) => l.id)).toEqual([
      "claude",
      "openai",
      "gemini",
      "deepseek",
      "grok",
      "meta",
      "ollama",
      "openrouter",
      "opencode",
      "apple",
    ]);
    expect(featherWandConnectorLogos.map((l) => l.id)).toEqual([
      "grafana",
      "github",
      "slack",
      "jira",
      "custom-mcp",
    ]);

    for (const logo of [...featherWandProviderLogos, ...featherWandConnectorLogos]) {
      expect(logo.svg).toContain("<svg");
      expect(logo.svg).toContain('viewBox="0 0 24 24"');
    }

    const grafana = featherWandConnectorLogos.find((l) => l.id === "grafana")!;
    const a = scopeSvgIds(grafana.svg, "copy-0");
    const b = scopeSvgIds(grafana.svg, "copy-1");
    expect(a).toContain('id="copy-0-grafana-fill"');
    expect(a).toContain("url(#copy-0-grafana-fill)");
    expect(b).toContain('id="copy-1-grafana-fill"');
    expect(b).not.toContain("copy-0-");
  });

  it("packs all 25 capability titles cleanly with zero gaps on 2-col and 4-col grids", () => {
    expect(featherWandCapabilities).toHaveLength(25);
    for (const cols of [2, 4]) {
      let col = 0;
      for (const item of featherWandCapabilities) {
        const span = item.flagship ? 2 : 1;
        expect(col + span, `gap before ${item.title} in ${cols}-col`).toBeLessThanOrEqual(cols);
        col = (col + span) % cols;
      }
      expect(col, `orphan slots in ${cols}-col`).toBe(0);
    }
  });

  it("includes reduced-motion support and puts the trademark disclaimer in the site footer", () => {
    const disclaimer =
      "All product names, logos, and trademarks are the property of their respective owners. Their use does not imply affiliation or endorsement.";
    expect(component).toContain("prefers-reduced-motion: reduce");
    expect(component).not.toContain(disclaimer);
    expect(footer).toContain(disclaimer);
  });
});
