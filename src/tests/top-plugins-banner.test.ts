import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const banner = readFileSync(resolve(root, "src/components/TopPluginsBanner.astro"), "utf-8");
const layout = readFileSync(resolve(root, "src/layouts/JMeterLayout.astro"), "utf-8");

describe("Top 10 JMeter Plugins announcement banner", () => {
  it("links to the ranking page with jmeter.ai attribution", () => {
    expect(banner).toContain(
      "https://plugins.jmeter.ai/top-jmeter-plugins-2026/?utm_source=jmeter.ai&utm_medium=banner&utm_campaign=top-plugins-2026",
    );
    expect(layout).toContain("<TopPluginsBanner />");
  });

  it("provides an accessible dismiss control and persists dismissal until expiry", () => {
    expect(banner).toContain('aria-label="Dismiss announcement"');
    expect(banner).toContain("jmai-banner-top-plugins-2026");
    expect(banner).toContain("2027-02-01T00:00:00Z");
    expect(banner).toContain('role="region" aria-label="Announcement"');
  });
});
