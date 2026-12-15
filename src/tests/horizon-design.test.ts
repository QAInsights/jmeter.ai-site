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

  it("uses a feather-only home link and follows the system theme until a visitor chooses one", () => {
    const header = read("src/components/Header.astro");
    const layout = read("src/layouts/JMeterLayout.astro");
    expect(header).toMatch(/<a href="\/" aria-label="JMeter\.ai home"[^>]*>\s*<svg[\s\S]*?<\/svg>\s*<\/a>/);
    expect(header).not.toContain("font-mono");
    expect(header).toContain("theme-toggle");
    expect(header).not.toContain("⚡");
    expect(layout).toContain("prefers-color-scheme: light");
    expect(layout).toContain("jmeter-ai-theme");
    expect(layout).toContain('meta.dataset.themeColor === root.dataset.theme');
  });

  it("uses Trace typography, selection and browser chrome colors", () => {
    const css = read("src/styles/global.css");
    const head = read("src/components/SEOHead.astro");
    const manifest = JSON.parse(read("public/site.webmanifest"));
    expect(head).toContain("IBM+Plex+Sans:wght@400;500;600;700");
    expect(head).not.toContain("IBM+Plex+Mono");
    expect(head).not.toContain("family=Inter");
    expect(css).not.toContain('"Inter"');
    expect(css).toContain('--font-sans: "IBM Plex Sans",');
    expect(css).toContain('--font-mono: "Open Mono",');
    expect(css).toContain("--font-display: var(--font-sans);");
    expect(css).toMatch(/::selection\s*\{\s*background: var\(--action\);\s*color: var\(--on-action\);/);
    expect(head).toContain('content="light dark"');
    expect(head).toContain('content="#02102f" media="(prefers-color-scheme: dark)"');
    expect(head).toContain('content="#fffcf9" media="(prefers-color-scheme: light)"');
    expect(manifest.theme_color).toBe("#02102f");
    expect(manifest.background_color).toBe("#02102f");
  });

  it("self-hosts Open Mono in the site’s monospace weights", () => {
    const css = read("src/styles/global.css");
    for (const [style, weight] of [["Regular", 400], ["Medium", 500], ["SemiBold", 600], ["Bold", 700]]) {
      const path = `/fonts/open-mono/OpenMono-${style}-latin.woff2`;
      expect(css).toContain(`src: url("${path}") format("woff2");\n  font-weight: ${weight};`);
      expect(readFileSync(resolve(root, `public${path}`)).toString("ascii", 0, 4)).toBe("wOF2");
    }
    expect(read("public/fonts/open-mono/OFL.txt")).toContain("SIL OPEN FONT LICENSE");
  });

  it("points the manifest and browser icon links at existing, versioned Horizon assets", () => {
    const head = read("src/components/SEOHead.astro");
    const { icons } = JSON.parse(read("public/site.webmanifest"));
    expect(icons.length).toBeGreaterThan(0);
    const browserLinks = [...head.matchAll(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)];
    expect(browserLinks.length).toBeGreaterThan(0);
    for (const src of [...icons.map(({ src }: { src: string }) => src), ...browserLinks.map(([, href]) => href)]) {
      const url = new URL(src, "https://jmeter.ai");
      expect(url.searchParams.get("v")).toBe("horizon");
      expect(readFileSync(resolve(root, `public${url.pathname}`)).length).toBeGreaterThan(0);
    }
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
