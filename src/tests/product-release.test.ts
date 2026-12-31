import { describe, expect, it } from "vitest";
import { installMethods, products } from "../data/products";
import { featherWandInstallHowTo, featherWandInstallSteps, featherWandInstallUrl } from "../data/feather-wand-install";

describe("Feather Wand 4.x", () => {
  const product = products.find((product) => product.id === "feather-wand")!;
  const feature = (title: string) => product.features.find((item) => item.title === title)!;

  it("promotes shipped features rather than an upcoming release", () => {
    expect(product.upcomingRelease).toBeUndefined();
    expect(product.tagline).toBe("Feather Wand: Build, Debug, and Fix JMeter Tests with AI.");
    expect(product.description).toContain("headlessly from IDE integrations");
    for (const title of ["Workload Designer", "Make it pass", "Agent Mode", "Agent Skills and custom instructions", "Headless daemon for IDEs", "Feather Wand for VS Code"]) {
      expect(feature(title).description.length).toBeGreaterThan(0);
    }
    expect(JSON.stringify(product)).not.toMatch(/upcoming|coming in 4\.0|not the current published release/i);
  });

  it("preserves workload, remote verification, and draft-safety caveats", () => {
    expect(feature("Workload Designer").description).toContain("calibration run");
    expect(feature("Workload Designer").description).toContain("Bash, cmd, or PowerShell");
    expect(feature("Workload Preflight").description).toContain("Not verified");
    expect(feature("Workload Preflight").description).toContain("does not execute a test or call AI");
    expect(feature("Plan-aware chat starters").description).toContain("without sending, overwriting existing text, or changing the plan");
    expect(feature("Headless daemon for IDEs").description).toContain("loopback-only");
    expect(feature("Headless daemon for IDEs").description).toContain("Streamable MCP");
  });

  it("sets realistic expectations for guarded repairs", () => {
    expect(feature("Make it pass").description).toContain("Confirm target hosts");
    expect(feature("Make it pass").description).toContain("real JMeter runs");
    expect(feature("Make it pass").description).toContain("passing result is not guaranteed");
    expect(feature("Make it pass").description).toContain("Undo all");
  });

  it("leads new installs to limited no-key chat, not provider setup", () => {
    const defaultMethod = installMethods[0];
    expect(defaultMethod.id).toBe("plugins-manager");
    expect(defaultMethod.blocks.map(({ code }) => code).join(" ")).toContain("Apply Changes and Restart JMeter");
    expect(defaultMethod.blocks.at(-1)?.code).toMatch(/25 free chat messages\/month, no API key required.*v4\.3\.0.*first run if no other chat provider is configured.*chat-only/s);
    expect(product.faqs?.find(({ question }) => question === "Is Feather Wand free?")?.answer).toContain("25 chat messages per month");
  });

  it("says Chaos Test is opt-in, needs Chaos Mesh, and keeps AI out of the verdict", () => {
    const { description } = feature("Chaos Test");
    expect(description).toContain("Off by default");
    expect(description).toContain("Chaos Mesh in a test cluster");
    expect(description).toContain("never uses AI");
    expect(feature("Enhanced UI").description).toContain("Off by default");
  });

  it("documents the Windows daemon file-lock upgrade caveat", () => {
    const faq = product.faqs?.find(({ question }) => question === "Can I run JMeter while the Feather Wand daemon is running?");
    expect(faq?.answer).toContain("run side by side");
    expect(faq?.answer).toContain("JAR locked");
  });

  it("documents the VS Code extension, requirements, and Marketplace install command", () => {
    expect(feature("Feather Wand for VS Code").description).toContain("three-pane Agent View");
    expect(feature("Feather Wand for VS Code").description).toContain("bootstrap JMeter 5.6.3");
    const faq = product.faqs?.find(({ question }) => question === "Is Feather Wand available for VS Code?");
    expect(faq?.answer).toContain("Visual Studio Marketplace");
    expect(faq?.answer).toContain("Open VSX Registry");
    expect(faq?.answer).toContain("code --install-extension qainsights.feather-wand-jmeter");
    expect(faq?.answer).toContain("VS Code 1.96+ and Java 17+");
  });

  it("describes the same four ordered install steps in HowTo data", () => {
    expect(featherWandInstallHowTo["@id"]).toBe(`https://jmeter.ai${featherWandInstallUrl}`);
    expect(featherWandInstallHowTo.step).toMatchObject(featherWandInstallSteps);
    expect(featherWandInstallHowTo.step.map(({ name }) => name)).toEqual([
      "Open Plugins Manager", "Install Feather Wand", "Open Feather Wand", "Try Feather Wand Free",
    ]);
  });
});
