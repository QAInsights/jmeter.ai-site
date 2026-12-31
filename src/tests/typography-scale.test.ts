import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const read = (relPath: string) => readFileSync(resolve(root, relPath), "utf-8");

function walkFiles(dir: string, exts: RegExp, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, exts, out);
    } else if (exts.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("Site-wide typography scale and accessibility", () => {
  it("opts into OS text scaling via meta text-scale in SEOHead.astro", () => {
    expect(read("src/components/SEOHead.astro")).toContain(
      '<meta name="text-scale" content="scale" />',
    );
  });

  it("configures unitless line-height and text wrapping without overriding root font-size", () => {
    const css = read("src/styles/global.css");
    expect(css).toMatch(/body\s*\{[^}]*line-height:\s*[0-9.]+;/);
    expect(css).toMatch(/h1,\s*h2,\s*h3\s*\{[^}]*text-wrap:\s*balance;/);
    expect(css).toMatch(/p\s*\{[^}]*text-wrap:\s*pretty;/);
    expect(css).not.toMatch(/(?:html|:root)\s*\{[^}]*font-size\s*:/);
  });

  it("contains zero sub-12px or 26px arbitrary Tailwind font sizes across src/", () => {
    const files = walkFiles(resolve(root, "src"), /\.(astro|css)$/);
    const hits: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, "utf-8");
      const matches = content.match(/\btext-\[(?:9|10|11|26)px\]/g);
      if (matches) {
        hits.push(`${file.replace(root + "/", "")}: ${matches.join(", ")}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("avoids nonzero hardcoded pixel font-size rules in stylesheets and components", () => {
    const targets = [
      resolve(root, "src/styles/global.css"),
      resolve(root, "src/styles/legacy-panels.css"),
      ...readdirSync(resolve(root, "src/components"))
        .filter((f) => f.endsWith(".astro") && f !== "StoryDrawing.astro")
        .map((f) => resolve(root, "src/components", f)),
    ];
    const hits: string[] = [];
    for (const file of targets) {
      const content = readFileSync(file, "utf-8");
      const matches = [...content.matchAll(/font-size:\s*([0-9.]+)px/g)].filter(
        (m) => Number(m[1]) > 0,
      );
      if (matches.length > 0) {
        hits.push(`${file.replace(root + "/", "")}: ${matches.map((m) => m[0]).join(", ")}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("contains zero em-dashes across site content, source, and scripts", () => {
    const files = [
      ...walkFiles(resolve(root, "src"), /\.(astro|ts|css|md)$/),
      ...walkFiles(resolve(root, "public"), /\.(txt|md|sh|ps1|webmanifest)$/),
      resolve(root, "prompts.md"),
      resolve(root, "skills/jmeter.agent.md"),
    ];
    const hits: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, "utf-8");
      if (content.includes("\u2014")) {
        hits.push(file.replace(root + "/", ""));
      }
    }
    expect(hits).toEqual([]);
  });

  it("reflows the mobile header and publishes measured header height for FeatherWandStory", () => {
    const header = read("src/components/Header.astro");
    expect(header).toContain("flex-wrap items-center justify-between");
    expect(header).toContain("hidden sm:inline-flex");
    expect(header).toContain('"--jmai-header-height"');
    expect(header).toContain("new ResizeObserver(scheduleHeaderOffset).observe(header)");

    const story = read("src/components/FeatherWandStory.astro");
    expect(story).toContain("--header: var(--jmai-header-height, 65px)");
    expect(story).toContain("--header: var(--jmai-header-height, 71px)");
    expect(story).toContain("sizeObserver.observe(siteHeader");
  });
});
