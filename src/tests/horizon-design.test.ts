import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf-8");

describe("Horizon web design", () => {
  it("defines light and dark roles from the approved palette", () => {
    const css = read("src/styles/global.css");
    for (const token of [
      "--horizon-page-dark: #02102f",
      "--horizon-panel-dark: #0a1845",
      "--horizon-accent-dark: #64c5fc",
      "--horizon-action-dark: #fdd2c7",
      "--horizon-page-light: #fffcf9",
      "--horizon-panel-light: #eaf4fc",
      "--horizon-accent-light: #21569e",
    ]) {
      expect(css).toContain(token);
    }
    expect(css).not.toContain("--color-brand-purple: #7928ca");
  });

  it("uses a feather wordmark and follows the system theme until a visitor chooses one", () => {
    const header = read("src/components/Header.astro");
    const layout = read("src/layouts/JMeterLayout.astro");
    expect(header).toContain("JMeter<span");
    expect(header).toContain(".ai</span>");
    expect(header).toContain("theme-toggle");
    expect(header).not.toContain("⚡");
    expect(layout).toContain("prefers-color-scheme: light");
    expect(layout).toContain("jmeter-ai-theme");
  });

  it("replaces the decorative hero animation with an accessible workload preview", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toContain("Workload preview");
    expect(hero).toContain("aria-live=\"polite\"");
    expect(hero).toContain("Ramp");
    expect(hero).toContain("Steps");
    expect(hero).toContain("Spike");
    expect(hero).not.toContain("CreationHeroAnimation");
  });
});
