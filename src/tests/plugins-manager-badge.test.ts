import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf-8");

describe("Plugins Manager badge", () => {
  it("links to the searchable Feather Wand catalogue entry with the store light and dark badges", () => {
    const badge = read("src/components/PluginsManagerBadge.astro");
    expect(badge).toContain("https://jmeter-plugins.org/?search=feather-wand-jmeter-ai-agent");
    expect(badge).toContain("jmeter-plugins-manager-store-light.svg");
    expect(badge).toContain("jmeter-plugins-manager-store-dark.svg");
    expect(badge).toContain('data-cta="plugins-manager-badge"');
    expect(badge).toContain('target="_blank"');
    expect(badge).toContain('rel="noopener noreferrer"');
    expect(badge).toContain("Download Feather Wand from JMeter Plugins Manager");
  });

  it("reserves badge dimensions, scales within narrow viewports, and follows the site theme", () => {
    const badge = read("src/components/PluginsManagerBadge.astro");
    expect(badge.match(/width="280"/g)).toHaveLength(2);
    expect(badge.match(/height="56"/g)).toHaveLength(2);
    expect(badge).toContain("width: min(100%, 13.75rem);");
    expect(badge).toContain("border-radius: 0.75rem;");
    expect(badge).toContain("height: auto;");
    expect(badge).toContain(':global(:root[data-theme="dark"]) .plugins-manager-badge .plugins-manager-badge-light');
    expect(badge).toContain(':global(:root[data-theme="dark"]) .plugins-manager-badge .plugins-manager-badge-dark');
    expect(badge).not.toContain('loading="lazy"');
  });

  it("renders in the hero install card footer alongside the upgrade link", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toContain('import PluginsManagerBadge from "./PluginsManagerBadge.astro";');
    expect(hero).toMatch(/id="hero-install-cmd"[\s\S]*?<PluginsManagerBadge \/>[\s\S]*?data-cta="upgrade"/);
    expect(hero).not.toContain('data-cta="github"');
  });
});
