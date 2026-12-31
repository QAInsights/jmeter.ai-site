import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { products } from "../data/products";
import { trackEvent, WEB_TELEMETRY_ENDPOINT } from "../utils/analytics";

describe("analytics and Cloudflare web telemetry", () => {
  it("queues install events after Astro scopes the GA4 initializer", () => {
    const head = readFileSync(new URL("../components/SEOHead.astro", import.meta.url), "utf8");
    const init = head.match(/<script is:inline define:vars=\{\{ gaMeasurementId \}\}>([\s\S]*?)<\/script>/)?.[1];
    expect(init).toBeDefined();
    const browser = { dataLayer: [] as IArguments[] };
    runInNewContext(`(function(gaMeasurementId) { ${init} })("G-TEST")`, { window: browser });
    vi.stubGlobal("window", browser);
    try {
      trackEvent("install_command_copy", { location: "quickstart" });
      expect(browser.dataLayer.map(entry => entry[0])).toEqual(["js", "config", "event"]);
      expect(Array.from(browser.dataLayer[2])).toEqual(["event", "install_command_copy", { location: "quickstart" }]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("sends credential-free keepalive requests to telemetry.jmeter.ai on production hostnames", () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const sendBeacon = vi.fn().mockReturnValue(true);
    vi.stubGlobal("window", { location: { hostname: "jmeter.ai", pathname: "/skills/http-sampler/" } });
    vi.stubGlobal("navigator", { doNotTrack: "0", sendBeacon });
    vi.stubGlobal("fetch", fetchMock);
    try {
      trackEvent("skill_copy", { target: "http-sampler:SKILL.md", location: "skill_detail" });
      expect(sendBeacon).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledOnce();
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(WEB_TELEMETRY_ENDPOINT);
      expect(init.method).toBe("POST");
      expect(init.keepalive).toBe(true);
      expect(init.credentials).toBe("omit");
      expect(JSON.parse(String(init.body))).toEqual({
        event: "skill_copy",
        target: "http-sampler:SKILL.md",
        location: "skill_detail",
        path: "/skills/http-sampler/",
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("skips Cloudflare requests on non-production hostnames and when DNT is enabled", () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { location: { hostname: "localhost", pathname: "/quickstart/" } });
    vi.stubGlobal("navigator", { doNotTrack: "0" });
    try {
      trackEvent("install_command_copy", { method: "one_command_unix", location: "quickstart" });
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { location: { hostname: "jmeter.ai", pathname: "/quickstart/" } });
    vi.stubGlobal("navigator", { doNotTrack: "1" });
    try {
      trackEvent("install_command_copy", { method: "one_command_unix", location: "quickstart" });
      expect(fetchMock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps platform-specific install commands separated so copy never mixes Windows and Unix shells", () => {
    for (const product of products) {
      for (const step of product.installation) {
        if (step.code) {
          expect(step.code).not.toMatch(/# Windows[\s\S]*# (?:Linux|macOS)|# (?:Linux|macOS)[\s\S]*# Windows/);
        }
      }
    }
  });

  it("wires skill copy/download telemetry and widens quickstart to max-w-7xl", () => {
    const quickstart = readFileSync(new URL("../pages/quickstart.astro", import.meta.url), "utf8");
    const skillsIndex = readFileSync(new URL("../pages/skills/index.astro", import.meta.url), "utf8");
    const skillsSlug = readFileSync(new URL("../pages/skills/[slug].astro", import.meta.url), "utf8");
    const installPanel = readFileSync(new URL("../components/panels/InstallationPanel.astro", import.meta.url), "utf8");

    expect(quickstart).toContain('class="max-w-7xl mx-auto space-y-12"');
    expect(skillsIndex).toContain('trackEvent("skill_copy"');
    expect(skillsIndex).toContain('trackEvent("skill_download"');
    expect(skillsSlug).toContain('trackEvent("skill_copy"');
    expect(skillsSlug).toContain('trackEvent("skill_download"');
    expect(installPanel).toContain("skill_install_copy");
    expect(installPanel).toContain("install_command_copy");
    expect(installPanel).toContain("step.commands");
  });
});
