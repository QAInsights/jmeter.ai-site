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
    expect(changelogEntries[0].version).toBe("4.3.0");
    expect(changelogEntries[0].featured).toBe(true);
    expect(changelogEntries.filter((entry) => entry.featured).map((entry) => entry.version)).toEqual(["4.3.0"]);
    expect(changelogEntries.slice(0, 4).map((entry) => entry.version)).toEqual(["4.3.0", "4.2.2", "4.2.1", "4.2.0"]);
    expect(changelogEntries.at(-1)?.version).toBe("0.0.1");
  });

  it("counts section-based notes when a spotlight release moves into the archive", () => {
    const latest = changelogEntries.find((entry) => entry.version === "4.0.1")!;
    expect(latest.highlights).toBeUndefined();
    expect(changelogNoteCount(latest)).toBe(7);

    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.3.0")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.2.2")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.2.1")!)).toBe(10);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.2.0")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.1.1")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.1.0")!)).toBe(9);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.10")!)).toBe(5);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.9")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.8")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.7")!)).toBe(9);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.6")!)).toBe(13);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.5")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.4")!)).toBe(8);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.3")!)).toBe(9);
    expect(changelogNoteCount(changelogEntries.find((entry) => entry.version === "4.0.2")!)).toBe(14);
  });

  it("keeps public copy free of em dashes", () => {
    expect(JSON.stringify(changelogEntries)).not.toContain("\u2014");
  });
});
