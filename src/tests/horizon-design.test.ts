import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const read = (path: string) => readFileSync(resolve(root, path), "utf-8");

describe("Horizon web design", () => {
  it("defines light and dark roles from the approved palette", () => {
    const css = read("src/styles/global.css");
    for (const token of [
      "--horizon-page-dark: #02102f",
      "--horizon-panel-dark: #0a1845",
      "--horizon-accent-dark: #64c5fc",
      "--horizon-action-dark: #fdd2c7",
      "--horizon-page-light: #fffcf9",
      "--horizon-panel-light: #eaf4fc",
      "--horizon-accent-light: #21569e",
    ]) {
      expect(css).toContain(token);
    }
    expect(css).not.toContain("--color-brand-purple: #7928ca");
  });

  it("uses the README feather as the home logo and defaults to light before scripts run", () => {
    const header = read("src/components/Header.astro");
    const layout = read("src/layouts/JMeterLayout.astro");
    expect(header).toMatch(/<a href="\/" aria-label="JMeter\.ai home"[^>]*>\s*<img[\s\S]*?src="\/images\/feather-wand\.webp"[\s\S]*?\/>\s*<\/a>/);
    expect(readFileSync(resolve(root, "public/images/feather-wand.webp")).length).toBeGreaterThan(0);
    expect(header).not.toContain("font-mono");
    expect(header).toContain("theme-toggle");
    expect(header).not.toContain("⚡");
    expect(layout).toContain('<html lang="en" data-theme="light">');
    expect(layout).toContain("jmeter-ai-theme");
    expect(layout).toContain('meta.dataset.themeColor === root.dataset.theme');
  });

  it("keeps the GitHub star link icon-only and gives it an accessible name", () => {
    const header = read("src/components/Header.astro");
    expect(header).toMatch(/<a\s+href="https:\/\/github\.com\/QAInsights\/jmeter-ai"[^>]*aria-label="Star Feather Wand on GitHub"[^>]*title="Star Feather Wand on GitHub"[^>]*>\s*<svg[^>]*aria-hidden="true"[\s\S]*?<\/svg>\s*<\/a>/);
  });

  it("renders both header install links only on routes other than the homepage", () => {
    const header = read("src/components/Header.astro");
    expect(header).toContain('const showInstallCta = Astro.url.pathname !== "/";');
    const gatedLinks = Array.from(header.matchAll(/\{showInstallCta && \(\s*<a\b([^>]+)>[^<]+<\/a>\s*\)\}/g), ([, attrs]) => attrs);
    expect(gatedLinks).toHaveLength(2);
    for (const [index, location] of ["header", "header_mobile"].entries()) {
      expect(gatedLinks[index]).toContain('href="/feather-wand-free/"');
      expect(gatedLinks[index]).toContain("data-fw-header-install");
      expect(gatedLinks[index]).toContain(`data-location="${location}"`);
    }
  });

  it.each([[null, "light"], ["light", "light"], ["dark", "dark"], ["invalid", "light"]])(
    "initializes a saved preference of %s as %s and updates browser chrome",
    (saved, expected) => {
      const layout = read("src/layouts/JMeterLayout.astro");
      const script = layout.match(/<script is:inline>([\s\S]*?)<\/script>/)![1];
      const root = { dataset: { theme: "light" } };
      const metas = ["light", "dark"].map((themeColor) => ({ dataset: { themeColor }, media: "" }));
      runInNewContext(script, {
        document: { documentElement: root, querySelectorAll: () => metas },
        localStorage: { getItem: (key: string) => key === "jmeter-ai-theme" ? saved : null },
        MutationObserver: class { observe() {} },
      });
      expect(root.dataset.theme).toBe(expected);
      expect(metas.filter((meta) => meta.media === "all").map((meta) => meta.dataset.themeColor)).toEqual([expected]);
    },
  );

  it("uses Trace typography, selection and browser chrome colors", () => {
    const css = read("src/styles/global.css");
    const head = read("src/components/SEOHead.astro");
    const manifest = JSON.parse(read("public/site.webmanifest"));
    expect(head).toContain("api.fontshare.com/v2/css");
    expect(head).toContain("cabinet-grotesk");
    expect(head).toContain("switzer");
    expect(head).not.toContain("fonts.googleapis.com");
    expect(css).toContain('--font-sans: "Switzer",');
    expect(css).toContain('--font-mono: "Commit Mono",');
    expect(css).toContain('--font-display: "Cabinet Grotesk",');
    expect(css).toMatch(/h1, h2, h3, h4, h5, h6\s*\{\s*font-family: var\(--font-display\);/);
    expect(css).toMatch(/::selection\s*\{\s*background: var\(--action\);\s*color: var\(--on-action\);/);
    expect(head).toContain('content="light dark"');
    expect(head).toContain('content="#02102f" media="not all" data-theme-color="dark"');
    expect(head).toContain('content="#fffcf9" media="all" data-theme-color="light"');
    expect(manifest.theme_color).toBe("#fffcf9");
    expect(manifest.background_color).toBe("#fffcf9");
  });

  it("keeps card surfaces static on hover without removing keyboard focus", () => {
    const css = read("src/styles/global.css");
    expect(css).not.toMatch(/\.glass-panel-hover|\.vf-focus:hover/);
    expect(css).toContain(".vf-focus:focus-visible");
    expect(read("src/components/Testimonials.astro").match(/<figure[^>]+>/)?.[0]).not.toMatch(/hover:|transition/);
    expect(read("src/components/ProductSuite.astro")).toContain("group-hover:underline");
    expect(read("src/pages/products/[id].astro")).not.toMatch(/<tr[^>]*hover:/);
  });

  it("keeps idle viewfinder focus brackets from scaling outside cards on mobile", () => {
    const css = read("src/styles/global.css");
    const responsiveScale = /@media \(min-width: 640px\)\s*\{\s*\.vf-focus::before,\s*\.vf-focus::after\s*\{\s*transform: scale\(1\.15\);\s*\}\s*\}/;
    expect(css).toMatch(responsiveScale);
    expect(css.replace(responsiveScale, "")).not.toMatch(/\.vf-focus::(?:before|after)\s*\{[^}]*transform:\s*scale\(/);
    expect(css).toMatch(/\.vf-focus:focus-visible::before,\s*\.vf-focus:focus-visible::after\s*\{\s*opacity: 1;/);
  });

  it("self-hosts the variable Commit Mono font and its license", () => {
    const css = read("src/styles/global.css");
    const path = "/fonts/commit-mono/CommitMono.woff2";
    expect(css).toContain(`src: url("${path}") format("woff2");\n  font-weight: 200 700;`);
    expect(readFileSync(resolve(root, `public${path}`)).toString("ascii", 0, 4)).toBe("wOF2");
    expect(read("public/fonts/commit-mono/OFL.txt")).toContain("SIL OPEN FONT LICENSE");
  });

  it("points the manifest and browser icon links at existing, versioned Feather Wand assets", () => {
    const head = read("src/components/SEOHead.astro");
    const { icons } = JSON.parse(read("public/site.webmanifest"));
    expect(icons.length).toBeGreaterThan(0);
    const browserLinks = [...head.matchAll(/<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*href="([^"]+)"/g)];
    expect(browserLinks.length).toBeGreaterThan(0);
    for (const src of [...icons.map(({ src }: { src: string }) => src), ...browserLinks.map(([, href]) => href)]) {
      const url = new URL(src, "https://jmeter.ai");
      expect(url.searchParams.get("v")).toBe("feather");
      expect(readFileSync(resolve(root, `public${url.pathname}`)).length).toBeGreaterThan(0);
    }
  });

  it("keeps standard webmanifest icons transparent and maskable or touch icons opaque", async () => {
    const cornerAlpha = async (path: string) => {
      const image = await loadImage(resolve(root, `public/${path}`));
      const canvas = createCanvas(image.width, image.height);
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, 1, 1).data[3];
    };

    await expect(cornerAlpha("icon-192.png")).resolves.toBe(0);
    await expect(cornerAlpha("icon-512.png")).resolves.toBe(0);
    await expect(cornerAlpha("icon-maskable-512.png")).resolves.toBe(255);
    await expect(cornerAlpha("apple-touch-icon.png")).resolves.toBe(255);
  });

  it("leads the hero with the Feather Wand demo video instead of the decorative animation", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toContain("FeatherWandDemoVideo");
    expect(hero).toContain("aria-live=\"polite\"");
    expect(hero).not.toMatch(/id="hero-copy-status"[^>]*empty:hidden/);
    expect(hero).not.toContain("CreationHeroAnimation");
    expect(hero).not.toContain("Workload preview");
  });

  it("shows copy failures in a persistent positioned callout without layout shift", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toContain("relative mt-3 flex items-center justify-between");
    expect(hero).toMatch(/id="hero-copy-error"[^>]*aria-hidden="true"[^>]*class="hero-copy-error absolute/);
    expect(hero).toContain("Copy failed. Select the command and copy it manually.");
    expect(hero).toMatch(/\.hero-copy-btn\[data-failed\] ~ \.hero-copy-error\s*\{\s*opacity: 1;\s*visibility: visible;/);
    expect(hero).toMatch(/if \(!\(await copyText\(text\)\)\) \{\s*heroCopyBtn\.setAttribute\("data-failed", ""\);\s*announceCopyStatus\("Copy failed\. Select the command and copy it manually\."\);\s*return;/);
  });

  it("places the free-tier summary and two install buttons cleanly after the hero headline without a download stat", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toMatch(/<\/h1>\s*<p[^>]*>\{featherWandFreeSummary\}<\/p>\s*<div[^>]*>\s*<a\s+href=\{featherWandInstallUrl\}\s+data-cta="installation"[\s\S]*?data-cta="vscode-extension"/);
    expect(hero).toContain("Grok Build, Devin, or VSCodium");
    expect(hero).not.toMatch(/featherWandDownloads|>\s*downloads\s*</i);
  });

  it("places the official Plugins Manager badge in the hero installer card above the demo", () => {
    const hero = read("src/components/Hero.astro");
    expect(hero).toMatch(/class="[^"]*text-left[^"]*"\s*>\s*<h1[\s\S]*?\{featherWandFreeSummary\}[\s\S]*?id="hero-install-cmd"[\s\S]*?<PluginsManagerBadge \/>[\s\S]*?id="demo"[\s\S]*?<FeatherWandDemoVideoTabs\s*\/>/);
    expect(hero).not.toContain("Review test plans, design workloads");
  });

  it.each([
    "src/pages/products/[id].astro",
    "src/pages/feather-wand-free/index.astro",
    "src/pages/products/feather-wand/changelog.astro",
    "src/components/panels/FeaturesPanel.astro",
    "src/components/panels/CalculatorsPanel.astro",
    "src/components/panels/PlaylistPanel.astro",
    "src/styles/legacy-panels.css",
  ])("does not reintroduce gradient banners or dividers in %s", (path) => {
    expect(read(path)).not.toMatch(/gradient-to-|(?:linear|radial)-gradient\(|product-name-gradient|gradientShift/);
  });

  it("uses readable semantic colors for product taglines, FAQs, and calculator widgets", () => {
    const product = read("src/pages/products/[id].astro");
    const free = read("src/pages/feather-wand-free/index.astro");
    const widget = read("src/components/CalculatorWidget.astro");
    expect(product).not.toMatch(/product\.color(?:Rgb)?|#00e5ff/i);
    expect(product).toMatch(/<p [^>]*var\(--accent\)[^>]*>\{product\.tagline\}/);
    for (const page of [product, free]) {
      expect(page).toMatch(/<details class="[^"]*bg-\(--panel\)[^"]*border-\(--rule\)[^"]*">\s*<summary class="[^"]*text-\(--ink\)[^"]*">\s*\{faq\.question\}/);
    }
    expect(widget).toMatch(/<div class="[^"]*bg-\(--panel\)[^"]*border-\(--rule\)[^"]*" data-calc=/);
    expect(widget).not.toMatch(/#111827|#ff6b6b|bg-jm-/i);

    const css = read("src/styles/global.css");
    const luminance = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const srgb = parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255;
      return sum + weight * (srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4);
    }, 0);
    for (const theme of ["light", "dark"]) {
      const color = (role: string) => luminance(css.match(new RegExp(`--horizon-${role}-${theme}: #([a-f0-9]{6});`))![1]);
      for (const [foreground, background] of [["accent", "page"], ["ink", "panel"], ["text", "panel"], ["muted", "panel"], ["accent", "panel"]]) {
        const fg = color(foreground);
        const bg = color(background);
        expect((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05), `${theme} ${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
