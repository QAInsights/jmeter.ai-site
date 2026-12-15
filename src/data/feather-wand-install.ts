export const featherWandInstallAnchor = "plugins-manager";
export const featherWandInstallUrl = `/quickstart/#${featherWandInstallAnchor}`;

export const featherWandLatestVersion = "4.0.6";
export const featherWandFreeSummary = "10 free chat messages, no API key required.";
export const featherWandFreeDetails = `In v${featherWandLatestVersion}, Feather Wand Free is selected on first run if no other chat provider is configured. The 10 messages are a one-time allowance, and the guided first run includes one Agent Mode run. Otherwise Free is chat-only; connect a supported provider to use Agent Mode.`;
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
