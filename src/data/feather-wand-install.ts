export const featherWandInstallAnchor = "plugins-manager";
export const featherWandInstallUrl = `/quickstart/#${featherWandInstallAnchor}`;
export const featherWandOneCommandWin = "irm https://jmeter.ai/install.ps1 | iex";
export const featherWandOneCommandUnix = "curl -fsSL https://jmeter.ai/install.sh | sh";
export const featherWandVsCodeMarketplaceUrl = "https://marketplace.visualstudio.com/items?itemName=qainsights.feather-wand-jmeter";
export const featherWandVsCodeOpenVsxUrl = "https://open-vsx.org/extension/qainsights/feather-wand-jmeter";
export const featherWandVsCodeInstallCommand = "code --install-extension qainsights.feather-wand-jmeter";

export const featherWandLatestVersion = "4.2.1";
export const featherWandFreeSummary = "25 free chat messages/month, no API key required.";
export const featherWandFreeDetails = `In v${featherWandLatestVersion}, Feather Wand Free is selected on first run if no other chat provider is configured. You get 25 chat messages per month (resets monthly), plus a separate 10-turn Guided First Run Agent Mode allowance. Otherwise Free is chat-only; connect a supported provider to use Agent Mode on your own plans.`;
// GitHub Releases JAR download total (22,046 on 2026-12-14); refresh periodically.
export const featherWandDownloads = { display: "22K+", full: "22,000+" };

export const featherWandInstallSteps = [
  { name: "Open Plugins Manager", text: "In JMeter, go to Options → Plugins Manager → Available Plugins." },
  { name: "Install Feather Wand", text: "Search for Feather Wand, select it, then click Apply Changes and Restart JMeter." },
  { name: "Open Feather Wand", text: "After the restart, click the toolbar wand, use Ctrl+Shift+A (⌘⇧A on macOS), or choose Run → AI." },
  { name: "Try Feather Wand Free", text: `With no other chat provider configured, send your first message in Feather Wand Free. ${featherWandFreeSummary}` },
];

export const featherWandInstallHowTo = {
  "@type": "HowTo",
  "@id": `https://jmeter.ai${featherWandInstallUrl}`,
  name: "Install Feather Wand with JMeter Plugins Manager",
  description: "Install the AI plugin for Apache JMeter and try Feather Wand Free.",
  step: featherWandInstallSteps.map(({ name, text }) => ({ "@type": "HowToStep", name, text })),
};
