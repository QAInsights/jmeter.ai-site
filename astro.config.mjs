// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import compress from 'astro-compress';
import clerk from '@clerk/astro';

// https://astro.build/config
export default defineConfig({
  site: 'https://jmeter.ai',
  // Let astro-compress handle final HTML minification; keep Astro's built-in
  // whitespace squashing off to avoid double-work.
  compressHTML: false,
  integrations: [
    clerk(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      serialize(item) {
        if (item.url === 'https://jmeter.ai/settings/') {
          return undefined; // thin auth page — keep it out of the index
        }
        if (item.url === 'https://jmeter.ai/') {
          return { ...item, changefreq: 'daily', priority: 1.0 };
        }
        if (item.url === 'https://jmeter.ai/security/') {
          return { ...item, priority: 0.8 };
        }
        if (/^https:\/\/jmeter\.ai\/jmeter-(auto-correlation|ollama|chatgpt|claude-code|mcp-server)\/$/.test(item.url)) {
          return { ...item, priority: 0.85, fullPrecisionPriority: true };
        }
        if (item.url.includes('/skills/') && item.url.endsWith('.md')) {
          return undefined;
        }
        if (/\/(challenge|calculators|prompts|skills)\/$/.test(item.url)) {
          return { ...item, changefreq: 'weekly', priority: 0.9 };
        }
        if (/\/(challenge|calculators|prompts|skills)\/[^/]+\/$/.test(item.url)) {
          return { ...item, changefreq: 'monthly', priority: 0.8 };
        }
        if (item.url.startsWith('https://jmeter.ai/products/')) {
          return { ...item, changefreq: 'weekly', priority: 0.9 };
        }
        return item;
      },
    }),
    // Must be LAST so it sees the final build output.
    // Compresses HTML, CSS, JS, SVG, and raster images in dist/.
    compress({
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false, // keep quotes — safer for SVG attrs
          collapseWhitespace: true,
          minifyCSS: true,
          minifyJS: true,
          removeComments: true,
          sortAttributes: true,
          sortClassName: true,
          decodeEntities: true,
        },
      },
      CSS: true,
      JavaScript: true,
      SVG: true,
      // Skip image recompression — Astro's Sharp service already handles
      // OG / favicon assets; avoids long build times and extra CPU.
      Image: false,
      // Logger accepts `boolean | 0 | 1 | 2` per @playform/pipe types
      // (default: 2). Using 1 = summary-only output (one line per file-type)
      // — quieter for CI logs while still confirming compression ran.
      Logger: 1,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
      minify: 'esbuild',
    },
  },
});