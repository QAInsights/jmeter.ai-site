import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";
import { trackEvent } from "../utils/analytics";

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
