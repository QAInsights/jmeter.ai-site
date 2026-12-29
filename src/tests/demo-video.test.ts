import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");

describe("Feather Wand demo video", () => {
  it("defaults to Chat, offers Agent and VS Code, and defers all video sources", () => {
    const component = readFileSync(resolve(root, "src/components/FeatherWandDemoVideoTabs.astro"), "utf-8");
    expect(component).toMatch(/label: "Chat"[\s\S]*?label: "Agent"[\s\S]*?label: "VS Code"/);
    expect(component).not.toContain('label: "IDE"');
    expect(component).toContain('role="tablist"');
    expect(component).toContain('aria-selected={index === 0 ? "true" : "false"}');
    expect(component).toContain('hidden={index !== 0}');
    expect(component).toMatch(/<video\b[^>]*\bdata-src=\{src\}/);
    expect(component).not.toMatch(/<(?:video|source)\b[^>]*\ssrc=/);
    expect(component).toContain('case "ArrowLeft"');
    expect(component).toContain('case "ArrowRight"');
    expect(component).toContain("featherWandVsCodeMarketplaceUrl");
    expect(component).toContain("featherWandVsCodeOpenVsxUrl");
    expect(component).toContain("Open Visual Studio Marketplace");
    expect(component).toContain("Open VSX Registry");

    for (const [, path] of component.matchAll(/"(\/videos\/[^"]+)"/g)) {
      expect(statSync(resolve(root, `public${path}`)).size).toBeGreaterThan(1_000);
    }
  });

  it("clips the video and play overlay inside the rounded video frame", () => {
    const component = readFileSync(resolve(root, "src/components/FeatherWandDemoVideoTabs.astro"), "utf-8");
    expect(component).toMatch(/<div class="[^"]*aspect-video overflow-hidden rounded-2xl border border-\(--rule\)[^"]*">\s*<video[\s\S]*?<\/video>\s*<button[\s\S]*?data-demo-play/);
  });
});
