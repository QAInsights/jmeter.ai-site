import { describe, expect, it } from "vitest";
import { changelogEntries, changelogNoteCount, changelogStats } from "../data/changelog";

describe("Feather Wand changelog data", () => {
  it("contains only unique stable releases with canonical GitHub links", () => {
    const versions = changelogEntries.map((entry) => entry.version);
    expect(new Set(versions).size).toBe(versions.length);
    expect(changelogStats.releaseCount).toBe(changelogEntries.length);
    expect(changelogEntries.some((entry) => entry.version.includes("RC"))).toBe(false);

    for (const entry of changelogEntries) {
      expect(entry.url).toMatch(/^https:\/\/github\.com\/QAInsights\/jmeter-ai\/releases\/tag\//);
      expect(entry.date).toMatch(/^\w+ \d{1,2}, \d{4}$/);
      expect(entry.highlights?.length ?? entry.sections?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it("starts with the latest stable release and ends with the initial release", () => {
    expect(changelogEntries[0].version).toBe("4.0.1");
    expect(changelogEntries[0].featured).toBe(true);
    expect(changelogEntries.at(-1)?.version).toBe("0.0.1");
  });

  it("counts section-based notes when a spotlight release moves into the archive", () => {
    const latest = changelogEntries.find((entry) => entry.version === "4.0.1")!;
    expect(latest.highlights).toBeUndefined();
    expect(changelogNoteCount(latest)).toBe(7);
  });

  it("keeps public copy free of em dashes", () => {
    expect(JSON.stringify(changelogEntries)).not.toContain("—");
  });
});
