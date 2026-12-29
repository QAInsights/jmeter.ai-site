import { products, siteConfig } from "../data/products";
import { calculators } from "../data/calculators";
import { featherWandVsCodeInstallCommand, featherWandVsCodeMarketplaceUrl, featherWandVsCodeOpenVsxUrl } from "../data/feather-wand-install";

const SITE_URL = siteConfig.url.replace(/\/$/, "");

export function renderHomepageMarkdown(): string {
  const productLines = products.map((product) => {
    const productUrl = product.externalUrl ?? `${SITE_URL}/products/${product.id}/`;
    return `- **[${product.name}](${productUrl})** — ${product.tagline}. ${product.description}`;
  });

  const calculatorLines = calculators.map(
    (calc) => `- **[${calc.name}](${SITE_URL}/calculators/${calc.id}/)** — ${calc.tagline} (\`${calc.formula}\`)`,
  );

  return [
    `# ${siteConfig.title}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "## Quick Install (Feather Wand — JMeter AI Agent)",
    "",
    "```bash",
    "# macOS / Linux",
    "bin/PluginsManagerCMD.sh install feather-wand-jmeter-ai-agent",
    "",
    "# Windows",
    "bin\\PluginsManagerCMD.bat install feather-wand-jmeter-ai-agent",
    "```",
    "",
    "## Feather Wand for VS Code",
    "",
    `- Install [Feather Wand: JMeter AI Agent](${featherWandVsCodeMarketplaceUrl}) from the Visual Studio Marketplace.`,
    `- Open VSX Registry listing for VS Code-compatible editors: ${featherWandVsCodeOpenVsxUrl}`,
    `- CLI: \`${featherWandVsCodeInstallCommand}\``,
    "- Opens .jmx files in Agent View with chat, live plan review, JMX fixing, recording, correlation, headless smoke runs, and loopback MCP. Requires VS Code 1.96+ and Java 17+.",
    "",
    "## Products & Plugins",
    "",
    ...productLines,
    "",
    "## Performance Testing Calculators",
    "",
    ...calculatorLines,
    "",
    "## Learning & Prompts",
    "",
    `- **[30-Day Performance Testing Challenge](${SITE_URL}/challenge/)** — Daily hands-on performance testing scenarios (Days 1–30).`,
    `- **[AI Prompts Hub](${SITE_URL}/prompts/)** — Copy-ready prompt templates for JMeter, k6, Gatling, correlation, CI/CD, and observability.`,
    `- **[Quickstart Guide](${SITE_URL}/quickstart/)** — Get up and running with Feather Wand and Apache JMeter.`,
    `- **[JMeter Auto Correlation](${SITE_URL}/jmeter-auto-correlation/)** — Extract dynamic values and replay requests with Feather Wand.`,
    `- **[JMeter with Ollama](${SITE_URL}/jmeter-ollama/)** — Set up local, chat-only AI with no API key.`,
    `- **[JMeter with ChatGPT](${SITE_URL}/jmeter-chatgpt/)** — Connect OpenAI or use ChatGPT/Codex with Feather Wand.`,
    `- **[JMeter with Claude Code](${SITE_URL}/jmeter-claude-code/)** — Use Anthropic Claude, the embedded CLI, or MCP.`,
    `- **[JMeter MCP Server](${SITE_URL}/jmeter-mcp-server/)** — Compare the built-in GUI server with the standalone CLI server.`,
    `- **[Security & Enterprise Approval](${SITE_URL}/security/)** — Review data residency, admin controls, and the InfoSec checklist.`,
    `- **[Trace Design System](${SITE_URL}/design/)** — Explore the web design system and its relationship to Feather Wand’s H3 interface.`,
    "",
    "## API & Machine-Readable Resources",
    "",
    `- **OpenAPI Specification**: ${SITE_URL}/openapi.json`,
    `- **API Catalog (RFC 9727)**: ${SITE_URL}/.well-known/api-catalog`,
    `- **JSON API Health**: ${SITE_URL}/api/v1/health`,
    `- **JSON API Products**: ${SITE_URL}/api/v1/products`,
    `- **LLMs Directory**: ${SITE_URL}/llms.txt`,
    `- **Agent Skill**: ${SITE_URL}/skill.md`,
    `- **Agent Manifest**: ${SITE_URL}/.well-known/ai-agent.json`,
    `- **Sitemap**: ${SITE_URL}/sitemap-index.xml`,
    `- **RSS Feed**: ${SITE_URL}/rss.xml`,
    "",
  ].join("\n");
}

export function renderNotFoundMarkdown(pathname: string): string {
  const safePath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  return [
    "# 404 Not Found",
    "",
    `The requested path \`${safePath}\` does not exist on ${SITE_URL}.`,
    "",
    "## Where to go next",
    "",
    `- [Homepage](${SITE_URL}/) — Overview of JMeter.AI products and plugins`,
    `- [llms.txt](${SITE_URL}/llms.txt) — Complete guide to JMeter.AI resources for AI agents`,
    `- [OpenAPI Specification](${SITE_URL}/openapi.json) — Machine-readable JSON API schema`,
    `- [API Catalog](${SITE_URL}/.well-known/api-catalog) — RFC 9727 API discovery linkset`,
    `- [Sitemap](${SITE_URL}/sitemap-index.xml) — Full list of indexed pages`,
    `- [Agent Skill](${SITE_URL}/skill.md) — Canonical Apache JMeter skill reference`,
    "",
  ].join("\n");
}
