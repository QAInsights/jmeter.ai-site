import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SKILL_CATEGORIES,
  SKILL_DESCRIPTION_MAX_CHARS,
  SKILL_MAX_CHARS,
  SKILL_SLUG_PATTERN,
  getSkillBySlug,
  getSkillsByCategory,
  skills,
} from "../data/skills";

const require = createRequire(import.meta.url);
const yaml = require("js-yaml") as { load: (input: string) => unknown };

const root = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf-8");

describe("JMeter Skills Directory data", () => {
  it("contains 18 skills with unique valid slugs", () => {
    expect(skills).toHaveLength(18);
    const slugs = skills.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(18);
    for (const slug of slugs) {
      expect(slug).toMatch(SKILL_SLUG_PATTERN);
    }
  });

  it("matches exact built-in skill slugs from Feather Wand", () => {
    const builtinSlugs = skills
      .filter((s) => s.status === "builtin")
      .map((s) => s.slug)
      .sort();
    expect(builtinSlugs).toEqual([
      "groovy-jsr223-best-practices",
      "load-profile-design",
      "oauth2-token-refresh",
    ]);
    expect(skills.filter((s) => s.status === "importable")).toHaveLength(15);
  });

  it("covers all 6 categories", () => {
    for (const category of SKILL_CATEGORIES) {
      expect(getSkillsByCategory(category).length).toBeGreaterThan(0);
    }
    expect(getSkillBySlug("http-rest-api-testing")?.category).toBe("Samplers");
  });

  it("validates YAML frontmatter with a YAML parser, limits, and read_skill_file guidance on every skill", () => {
    for (const skill of skills) {
      expect(skill.description.length).toBeGreaterThan(0);
      expect(skill.description.length).toBeLessThanOrEqual(SKILL_DESCRIPTION_MAX_CHARS);
      expect(skill.skillMd.length).toBeLessThanOrEqual(SKILL_MAX_CHARS);
      expect(skill.elements.length).toBeGreaterThan(0);

      const match = skill.skillMd.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]+)$/);
      expect(match, `Missing frontmatter fences in ${skill.slug}`).not.toBeNull();

      let parsed: unknown;
      expect(() => {
        parsed = yaml.load(match![1]);
      }, `Invalid YAML frontmatter in ${skill.slug}`).not.toThrow();

      expect(parsed).toBeTypeOf("object");
      expect(parsed).not.toBeNull();
      const frontmatter = parsed as Record<string, unknown>;
      expect(frontmatter.name).toBe(skill.slug);
      expect(frontmatter.description).toBe(skill.description);
      expect(match![2].trim().length).toBeGreaterThan(0);

      expect(skill.skillMd).not.toMatch(/read_skill_file[^\n]*skill=/);
      expect(skill.skillMd).not.toContain('skill="');

      for (const ref of skill.references) {
        expect(ref.path).toBe(`references/${ref.filename}`);
        expect(ref.content.length).toBeGreaterThan(0);
        expect(ref.content.length).toBeLessThanOrEqual(SKILL_MAX_CHARS);
        expect(skill.skillMd).toContain(`path="${ref.filename}"`);
      }
    }
  });
});

describe("JMeter Skills Directory pages and Trace compliance", () => {
  const skillFiles = [
    "src/data/skills.ts",
    "src/pages/skills/index.astro",
    "src/pages/skills/[slug].astro",
    "src/pages/skills/[slug]/SKILL.md.ts",
    "src/pages/skills/[slug]/references/[file].ts",
    "src/tests/skills-directory.test.ts",
  ];

  it("contains zero em-dashes across all skills files", () => {
    for (const file of skillFiles) {
      expect(read(file), `Found em-dash in ${file}`).not.toContain("\u2014");
    }
  });

  it("follows Trace design rules without gradients or legacy tokens", () => {
    for (const page of [
      "src/pages/skills/index.astro",
      "src/pages/skills/[slug].astro",
    ]) {
      const content = read(page);
      expect(content).not.toMatch(/gradient-to-|(?:linear|radial)-gradient\(|bg-jm-/i);
      expect(content).toContain("vf-focus");
    }
  });

  it("links to /skills/ from both Header and Footer", () => {
    expect(read("src/components/Header.astro")).toContain('href: "/skills/"');
    expect(read("src/components/Footer.astro")).toContain('href="/skills/"');
  });

  it("configures markdown headers in vercel.json and sitemap rules in astro.config.mjs", () => {
    expect(read("vercel.json")).toContain('"/skills/(.*).md"');
    const astroConfig = read("astro.config.mjs");
    expect(astroConfig).toContain("item.url.includes('/skills/') && item.url.endsWith('.md')");
    expect(astroConfig).toContain("challenge|calculators|prompts|skills");
  });

  it("avoids overflow-x-auto around vf-focus controls so ghost scrollbars do not appear", () => {
    expect(read("src/pages/skills/index.astro")).not.toContain("overflow-x-auto");
    const detail = read("src/pages/skills/[slug].astro");
    const tablistMatch = detail.match(/<div[^>]*role="tablist"[^>]*>/);
    expect(tablistMatch).not.toBeNull();
    expect(tablistMatch![0]).not.toContain("overflow-x-auto");
  });
});
