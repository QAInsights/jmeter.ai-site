type GtagParams = Record<string, unknown>;

export const WEB_TELEMETRY_ENDPOINT = "https://telemetry.jmeter.ai/v1/web";

const TELEMETRY_HOSTS = new Set(["jmeter.ai", "www.jmeter.ai"]);
const EVENT_RE = /^[a-z0-9_]{1,40}$/;

function sanitizeField(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const cleaned = String(value)
    .replace(/[^a-zA-Z0-9_./:@ -]/g, "_")
    .trim()
    .slice(0, 64);
  return cleaned || undefined;
}

function sendWebTelemetry(name: string, params: GtagParams): void {
  if (typeof window === "undefined") return;
  const hostname = window.location?.hostname ?? "";
  if (!TELEMETRY_HOSTS.has(hostname)) return;
  if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return;
  if (!EVENT_RE.test(name)) return;

  const target = sanitizeField(
    params.target ?? params.method ?? params.product_id ?? params.skill ?? params.theme ?? params.link_url
  );
  const location = sanitizeField(params.location ?? params.category);
  const rawPath = window.location?.pathname ?? "";
  const path = rawPath.startsWith("/") ? rawPath.slice(0, 128) : undefined;

  const payload = JSON.stringify({
    event: name,
    ...(target ? { target } : {}),
    ...(location ? { location } : {}),
    ...(path ? { path } : {}),
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const sent = navigator.sendBeacon(
        WEB_TELEMETRY_ENDPOINT,
        new Blob([payload], { type: "text/plain" })
      );
      if (sent) return;
    }
    if (typeof fetch === "function") {
      void fetch(WEB_TELEMETRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Telemetry must never break user interactions.
  }
}

/**
 * Fire a GA4 custom event and an anonymous aggregate beacon to telemetry.jmeter.ai.
 * Safe everywhere: no-ops when gtag/browser APIs are unavailable so it never throws.
 */
export function trackEvent(name: string, params: GtagParams = {}) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", name, params);
  sendWebTelemetry(name, params);
}
