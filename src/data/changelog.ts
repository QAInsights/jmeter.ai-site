export interface ChangelogSection {
  title: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  major: "4.x" | "3.x" | "2.x" | "1.x" | "Initial";
  url: string;
  compareUrl?: string;
  summary?: string;
  sections?: ChangelogSection[];
  highlights?: string[];
  featured?: boolean;
}

const release = (tag: string) => `https://github.com/QAInsights/jmeter-ai/releases/tag/${tag}`;

export const changelogEntries: ChangelogEntry[] = [
  {
    version: "4.3.0",
    date: "December 31, 2026",
    major: "4.x",
    url: release("v4.3.0"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.2.2...v4.3.0",
    summary: "Feather Wand 4.3.0 adds Super Key for all of JMeter, 27 free color themes, a new Settings window, and read-only chat switching during a run.",
    featured: true,
    sections: [
      {
        title: "Added",
        items: [
          "Super Key: press Ctrl+K (Cmd+K on macOS) anywhere in JMeter to add elements, run menu actions, jump around the test plan, run Git commands, or start a Feather Wand workflow.",
          "Time saved: Super Key estimates the time it saves against using the mouse, with a breakdown by category. The figures stay on your machine.",
          "Color themes: 27 JMeter Studio themes, including the nine that used to be Pro, are free under Enhanced UI > Appearance. Light and dark mode each remember their own theme.",
          "Settings gear: with Enhanced UI on, open Settings in one click from the JMeter header.",
          "Chat switching during a run: read another chat while the agent or a request is still working, then return to the running chat.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Settings: a wider window groups preferences into Interface, Chat, Agent, Spend limits, and Privacy, with search across all of them.",
          "Theme readability: text, selections, buttons, checkboxes, and code editors keep enough contrast in every theme.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Agent Mode deletes: deleting several elements in one plan review removes the right ones, even when earlier deletes shift their positions.",
        ],
      },
    ],
  },
  {
    version: "4.2.2",
    date: "December 30, 2026",
    major: "4.x",
    url: release("v4.2.2"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.2.1...v4.2.2",
    summary: "Feather Wand 4.2.2 adds Agent Skills, AGENTS.md custom instructions, read-only variable dependency inspection, and a smoother guided first-run demo.",
    sections: [
      {
        title: "Added",
        items: [
          "Agent Skills: load reusable SKILL.md playbooks on demand. Three built-in skills cover OAuth2 token refresh, load profile design, and Groovy JSR223 best practices, and custom skills live under ~/.jmeter-ai/skills with optional reference files.",
          "@skills picker: browse enabled skills from the composer and insert @skill:<name> when a task needs the full playbook immediately.",
          "Skills manager: create, edit, duplicate, disable, and delete skills in Settings, with bounded reads, path confinement, atomic writes, and frontmatter preservation.",
          "AGENTS.md custom instructions: keep global agent rules in ~/.jmeter-ai/AGENTS.md, edit them in Settings, reload them on every run, and reset to the starter template when needed.",
          "Variable dependency inspection: the read-only get_variable_dependencies tool reports literal variable references and candidate source labels to Agent Mode, the daemon, and MCP clients without exposing values or reading files.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Guided first run: the demo target card and Run demo button start the Agent demo directly, while custom URLs still use Build & Run.",
          "Skill prompt use: only a compact catalog enters the system prompt unless a skill is explicitly mentioned or loaded on demand.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Last run ordering: Transaction Controller rows keep their real execution order in shuffled runs, including duplicate labels in unexecuted branches.",
        ],
      },
    ],
  },
  {
    version: "4.2.1",
    date: "December 27, 2026",
    major: "4.x",
    url: release("v4.2.1"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.2.0...v4.2.1",
    summary: "Feather Wand 4.2.1 polishes Enhanced UI: a smarter Last run table, Mac appearance fixes, accent-aware icons, and stronger auto-correlation.",
    sections: [
      {
        title: "Improved",
        items: [
          "Last run table: the Enhanced UI footer clears or aggregates results, shows richer visuals, and lists Transaction Controllers alongside samplers.",
          "Mac appearance: controls preview the JMeter theme live and stay at the top right above a docked chat, the full-width Mac toolbar hides while Agent View detaches the workspace, and native Add menu entries match the Enhanced UI tree icons.",
          "Icons: settings and quick replies pick up the accent color, with a new Record pill.",
          "Auto-correlation: handles numeric IDs, built-in patterns, JSON extractors, and reuse across headers or the raw body.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Footer layout: the expanded footer is capped relative to the workspace so its header stays visible, no longer overlaps on narrow widths, and scrolls horizontally when the table columns are wider.",
          "Keyboard navigation: row navigation and the Shift+F10 context menu shortcut work in the Last run table again, and row actions keep table focus.",
          "Fresh results: stale footer results clear when switching or closing test plans, redacted sampler and transaction labels locate correctly in the tree, and aggregate history survives the first save of an untitled plan.",
          "Save handling: the saved TestPlanContext is captured synchronously, the active plan rebinds on Save As, and the context menu no longer erases results.",
          "Theme refresh: Last run components pick up light or dark switches immediately, Appearance opens centered over Settings, and About recenters on opening.",
          "Error detail: a soft-failure response code is no longer cited as the JMeter error detail.",
        ],
      },
    ],
  },
  {
    version: "4.2.0",
    date: "December 26, 2026",
    major: "4.x",
    url: release("v4.2.0"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.1.1...v4.2.0",
    summary: "Feather Wand 4.2.0 adds Chaos Test, which breaks an app in Kubernetes while JMeter sends load and tells you whether the SLA held, and Enhanced UI, which restyles JMeter itself.",
    sections: [
      {
        title: "Added",
        items: [
          "Chaos Test: use Chaos Mesh to add network delay, packet loss, CPU load, pod failure, or a pod kill while your JMeter test runs. See p95 and errors before, during, and after the fault, with a Passed, Failed, or Inconclusive verdict that never uses AI. It is off by default and needs Chaos Mesh in a test cluster.",
          "Find the breaking point: raise network delay, packet loss, or CPU load level by level and see the last level that held for each request.",
          "Load from JMeter servers: send the load from your remote_hosts while your machine controls the fault. The servers do not need Feather Wand.",
          "Chaos tests in CI: run the same test from the command line and get an exit code for passed, failed, inconclusive, or not started.",
          "Explain: ask the AI model selected in chat for likely causes and what to check next. In Agent mode it can also read Grafana through Connectors.",
          "Enhanced UI: give JMeter light and dark modes, an accent color, bundled fonts, zoom, tree search, a ramp-up preview, and a Last run table. Turn it on from the wand icon in the menu bar, without a restart.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Toolbar button: the Feather Wand button in the JMeter toolbar is icon-only and shows its shortcut in a tooltip.",
          "Connectors: the agent queries the exact times you give it, instead of always using the last run.",
        ],
      },
    ],
  },
  {
    version: "4.1.1",
    date: "December 25, 2026",
    major: "4.x",
    url: release("v4.1.1"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.1.0...v4.1.1",
    summary: "Feather Wand 4.1.1 adds search, filters, and a richer inspector to Plan Peek, and lets the VS Code extension show the same details.",
    sections: [
      {
        title: "Added",
        items: [
          "Plan Peek search: open it from the search icon or with Ctrl+F (Cmd+F on macOS), then step through highlighted matches. Filter the tree by requests, warnings, or pending changes while parent elements stay visible.",
          "Richer inspector: element details are grouped into cards with copy buttons, masked secrets, and links to where a variable is defined. Pending review changes appear beside the property they affect.",
          "Live agent activity: the element the agent is working on is highlighted in the tree.",
          "Plan Peek for VS Code: the headless daemon now serves inspector details, plan search, and enable or disable actions, so the Feather Wand extension can offer the same Plan Peek.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Adjustable layout: resize the space between the tree and the inspector.",
          "Pinned Plan Peek: a pinned panel stays open when you switch views.",
          "Theme support: Plan Peek follows the active JMeter theme.",
          "Copy feedback: copy buttons confirm with a tick, for single blocks and for Copy all.",
        ],
      },
    ],
  },
  {
    version: "4.1.0",
    date: "December 23, 2026",
    major: "4.x",
    url: release("v4.1.0"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.10...v4.1.0",
    summary: "Feather Wand 4.1.0 adds a headless daemon for IDE integrations with REST, SSE, and Streamable MCP APIs, plus headless recording and fixes for quick replies and next-message suggestions.",
    sections: [
      {
        title: "Added",
        items: [
          "Headless daemon for IDE integrations: run Feather Wand without the JMeter Swing UI while reusing the same JMeter engine, Chat, Agent Mode, plan review, smoke runs, correlation, providers, and MCP tools. The loopback-only server requires a bearer token, validates local origins, exposes authenticated REST and Server-Sent Events endpoints, and provides a Streamable HTTP MCP endpoint.",
          "VS Code-ready plan control: open, create, save, and inspect test plans; edit JSR223 scripts; run smoke tests and Workload Preflight; calculate workloads; apply SLA settings; scan and apply correlations; and manage providers, models, sessions, quick replies, prompt library entries, settings, and connectors through local API endpoints.",
          "Headless recording: start a manual proxy or AI browser recording, add steps, stop the capture, and produce a plan without opening the JMeter UI.",
          "Startup handshake: scripts/run-daemon.sh and FeatherWandDaemonMain print one JSON line with the port, bearer token, REST URL, MCP URL, and Feather Wand version, with clean shutdown on request or parent-process exit.",
        ],
      },
      {
        title: "Fixed",
        items: [
          "Quick reply drafts: Shift+Space works while the pointer is over a quick reply, even when the composer still has focus, and the shortcut no longer adds a stray space.",
          "Message action rows: Copy, Retry, response ratings, and quick replies stay vertically centered when narrow panels wrap them onto multiple rows.",
          "Next-message suggestions: a provider suggestion is still accepted when the final closing bracket is missing, while XML examples, CDATA, comments, regex lookbehinds, and performance thresholds such as p95 < 200 ms stay visible.",
          "Markdown and code samples: code fences nested in lists are recognized correctly, and unfinished XML or code samples are not mistaken for suggestion markup.",
          "Recording cleanup: retried recordings remove orphaned recording scaffolding, and proxied samplers keep their chronological order.",
        ],
      },
    ],
  },
  {
    version: "4.0.10",
    date: "December 22, 2026",
    major: "4.x",
    url: release("v4.0.10"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.9...v4.0.10",
    summary: "Feather Wand 4.0.10 adds customizable quick replies for completed answers, with keyboard access, send or draft behavior, and persistent shortcuts stored locally.",
    sections: [
      {
        title: "Added",
        items: [
          "Quick replies: hover over a completed answer or tab to its actions to reveal shortcuts for common follow-ups. Click or press Space to send one immediately, or Shift-click and Shift+Space to add it to the draft. Replies to earlier answers include a short quote so the model knows which answer is meant.",
          "Custom shortcuts: edit, reorder, or restore up to seven replies from More actions → Settings → Quick replies → Customize. Each shortcut has a Lucide icon, a label of up to 20 characters, and a message of up to 280 characters, stored locally in ~/.jmeter-ai/quick-replies.json.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Review before sending: clear Send immediately in the Quick replies settings to make every shortcut append to the composer instead of sending.",
          "Keyboard access: focus a quick reply and press Space to use it, or Shift+Space to edit it first.",
          "Reliable replies: quick replies stay with completed answers across session restores and panel resizing, and failed or rejected responses do not offer stale prompts.",
        ],
      },
    ],
  },
  {
    version: "4.0.9",
    date: "December 21, 2026",
    major: "4.x",
    url: release("v4.0.9"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.8...v4.0.9",
    summary: "Feather Wand 4.0.9 adds a full-window Agent view with Peek plan review, read-only Chat with a plan outline, and spend limits for AI usage.",
    sections: [
      {
        title: "Added",
        items: [
          "Full-window Agent view: press Ctrl+Shift+J (⌘⇧J on macOS) to give the conversation and chat history the full JMeter window, then switch back to the IDE with drafts, queued messages, and running replies intact.",
          "Peek plan: open the live test tree beside the conversation, including unsaved edits. In Review mode, see which elements the Agent proposes to add, change, move, or remove before deciding. Pin the tree to keep it open, or select Edit in IDE to open an element in JMeter.",
          "Read-only Chat: chat includes a short outline of the open plan by default, so questions can be asked in plain English without changing the plan. Edit requests can be switched to Agent mode with a supported model, and the outline can be omitted with jmeter.ai.chat.plan_outline=false.",
          "Spend limits: set optional estimated AI cost limits per conversation, day, or month. Feather Wand warns at 80% and pauses before the next model call when a limit is reached, so you can stop or continue that conversation, with totals available through @usage.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Chat controls: resize the message box, adjust thinking effort beside supported models, and queue a follow-up while keeping Stop available, with controls that wrap in narrow panels.",
          "Workload Preflight: results distinguish warnings from checks that could not be verified, and fixed findings can be rechecked for the same Thread Group, workload shape, and generator mode.",
          "Plan review: pending changes stay available when JMeter omits the default enabled flag on an element.",
          "Settings and layout: telemetry controls sit under Privacy, and switching back from Agent view restores the previous panel layout without a floating-panel flash.",
        ],
      },
    ],
  },
  {
    version: "4.0.8",
    date: "December 18, 2026",
    major: "4.x",
    url: release("v4.0.8"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.7...v4.0.8",
    summary: "Feather Wand 4.0.8 adds Connectors so the Agent can query Grafana, GitHub, Slack and Jira through MCP, interactive question cards, OpenAPI, Swagger and HAR import, a suggested next message, and message history in the chat input.",
    sections: [
      {
        title: "Added",
        items: [
          "Connectors for the Agent: a new Connectors window lets the Agent use external MCP servers, with presets for Grafana, GitHub, Slack and Jira plus custom servers started by command or reached by URL. After a load test, the Agent can read the exact run window and query observability data for that period to explain a latency or error rise. Read-only tools are on by default, and write tools are off by default and ask before each call.",
          "Agent questions with interactive cards: when the Agent needs information, it asks with a card in the transcript using buttons, checkboxes, free text, or several questions at once, then continues the same run with the answers.",
          "OpenAPI, Swagger and HAR import: attach an OpenAPI 3 or Swagger 2 description or a HAR recording and the Agent adds its requests as HTTP Request samplers through Plan review.",
          "Suggested next message: after a reply, the empty chat input shows the model's suggested next message in grey, accepted with Tab or Right arrow and dismissed with Esc, with a switch in Settings.",
          "Message history in the chat input: in an empty input, Up and Down step through the messages sent in the current conversation, and reopening a saved conversation brings its messages back.",
        ],
      },
      {
        title: "Improved",
        items: [
          "More actions menu and chat input: the menu opens inside the JMeter window, and the chat input starts three rows tall.",
          "Connectors window: opens at the Connect a provider size, shows setup help and a guide link for each connector, and shows the Grafana, Slack and Jira logos in their brand colors.",
          "OpenAPI 3.1 support: schema examples and const values are used for request bodies.",
        ],
      },
    ],
  },
  {
    version: "4.0.7",
    date: "December 17, 2026",
    major: "4.x",
    url: release("v4.0.7"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.6...v4.0.7",
    summary: "Feather Wand 4.0.7 refreshes Feather Wand Free with a monthly allowance and a one-click Guided First Run demo, adds an in-plugin update badge and Share with team, and expands MCP server discovery.",
    sections: [
      {
        title: "Added",
        items: [
          "Feather Wand Free monthly allowance: Free now includes 25 chat messages per month (resets on the 1st) plus a separate 10-turn Guided First Run Agent Mode demo that does not spend the monthly messages, with a one-click start at the target step and clearer monthly, guided, and per-network quota messages.",
          "In-plugin update badge: a pill beside the version label appears when a newer Feather Wand release is available and opens the release notes and update instructions on click.",
          "Share with team: a new session-menu item copies one-command install instructions to the clipboard, and transcript exports and Fix Reports gain an opt-out \"Generated with Feather Wand\" footer linking to jmeter.ai that stays outside unfinished code fences.",
          "MCP server discovery and auto-start: the session menu gains an MCP Server entry, the MCP dialog adds VS Code and Windsurf setup tabs alongside Claude Code, Cursor, and Codex, and a \"Start automatically when JMeter launches\" option persists to user.properties.",
          "Testimonial raffle: the testimonial action now mentions a raffle for a free 1-year JetBrains license.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Provider request compatibility: Google tool declarations omit empty parameter schemas and the model list filters to generateContent-capable models (default now gemini-3.5-flash-lite), Anthropic adaptive-thinking detection and temperature gating are corrected, reasoning-effort selection for toggleable OpenAI-compatible models is fixed, and Free errors are classified properly.",
          "DeepSeek Agent Mode: reasoning content is replayed in the agent history so DeepSeek can continue multi-step runs, and terminal outcome telemetry is recorded once per run with failed fallbacks counted as errors.",
          "Guided First Run and provider setup: hardened guided-run recovery, a wrapped Free provider description, and a panel minimum that refreshes after header density changes.",
          "Saved sessions and text polish: loading older sessions strips the legacy reverted-request prefix, and em dashes are removed from user-visible text.",
        ],
      },
    ],
  },
  {
    version: "4.0.6",
    date: "December 13, 2026",
    major: "4.x",
    url: release("v4.0.6"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.5...v4.0.6",
    summary: "Feather Wand 4.0.6 adds a Sessions sidebar, a guided first run, smoke run cards in chat, and agent plan review before changes are applied.",
    sections: [
      {
        title: "Added",
        items: [
          "Sessions sidebar: chats are now a first-class sidebar with unlimited retention, Done and Archive, 30-day Trash recovery, Fork, row export, and JMeter workflow badges.",
          "Guided first run wizard: a guided onboarding flow helps new users run a real first test with Feather Wand Free and Agent Mode, with fixes for blank-response assertions and incomplete guided runs.",
          "Smoke run cards in chat: every in-JMeter run captures smoke-run metrics and shows a live summary card in chat, with Explain, Fix failures, and Suggest SLAs actions.",
          "Agent plan review before apply: agent plan edits are staged on a detached copy, shown in a transcript review card before applying, and applied changes are highlighted in the JMeter tree.",
          "Message queue and Send immediately: messages sent while a response is running can be queued or sent immediately, with bounded parallel chat handling and a fix for a MessageCard test deadlock.",
          "Pop-out Feather Wand panel: the Feather Wand panel can pop out into its own window and dock back into JMeter.",
          "Command palette and searchable Settings: a command palette is available with Ctrl/Cmd+Shift+P, and preferences moved into a searchable Settings dialog with zoom and layout fixes for cramped or clipped controls.",
          "Design-system dialogs, toasts, and controls: remaining JOptionPane notices were replaced with design-system dialogs, toasts, and inline validation, with DsCheckBox, field dropdowns, dialog-header branding, and Alt-key mnemonics added across dialogs and menus.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Agent Mode reliability: plan-editing tools validate Java Request clients and defaults, configure elements at creation, reject incomplete adds, and check plan readiness before starting a run.",
          "Provider setup: fixed Meta, Ollama setup, and Bedrock provider failures.",
          "Load Profile funnel: routed /load locally with a starter preview and clearer empty and invalid states to reduce setup drop-off.",
          "UI polish and accessibility: improved chat menus and scrollbars, agent activity readability and copy, wrapped code lines, labeled context ring, contrast, About and provider polish, visible header controls at minimum width, and clearer model-picker and zoom feedback.",
          "Startup and housekeeping: skipped JMeter class scanning for the plugin jar to restore startup time, removed duplicate sidebar and chat-starter UI, refreshed the About dialog, and added anonymous plan-review, side-panel, and About interaction counters.",
        ],
      },
    ],
  },
  {
    version: "4.0.5",
    date: "December 8, 2026",
    major: "4.x",
    url: release("v4.0.5"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.4...v4.0.5",
    summary: "Feather Wand 4.0.5 introduces a unified design system across every surface, right-aligned chat bubbles with follow-up chips, and a live Reduce motion preference.",
    sections: [
      {
        title: "Added",
        items: [
          "Unified Design System: shared design tokens (ThemeColors, UiTokens, UiElevation, MotionTokens) and the Ds* component kit (DsDialog, DsDialogHeader, DsCard, DsField, DsButton, DsPill, DsPopup, DsTable, DsScrollPane) with WCAG AA contrast across Darcula and Light themes, rolled out across Provider Setup, Workload Designer, Correlation Studio, Extract this, Prompt Editor, Fix Report, Fix Result Card, Configure Record Mode, AI CLI Terminal, Jev Route and Triage cards, and context menus.",
          "Polished chat transcript: user messages render as right-aligned bubbles (up to 85% width) alongside flat assistant responses with rounded Markdown code blocks, live relative timestamps with full date and time hover tooltips, and an icon-only action strip with Copy (with checkmark feedback), Edit, Save prompt, Retry, and thumbs up/down ratings.",
          "Welcome quick-start cards and follow-up chips: the empty-state welcome screen presents clickable quick-start use-case cards above P95 Bench and Share feedback, and assistant replies offer 2 to 3 context-aware follow-up suggestion chips.",
          "Live Reduce motion preference: toggle Preferences > Reduce motion from the chat header menu (or set jmeter.ai.ui.reduce_motion=true) to pause activity animations and transcript spinners while keeping status outlines and elapsed counters visible.",
          "Model picker and keyboard polish: pin models directly from the list with Ctrl+P or Cmd+P, snap list height to whole rows, navigate segmented controls with arrow keys, and land keyboard focus immediately on the first form input when opening dialogs.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Zoom and live theme-switch parity: zooming scales user bubbles, assistant Markdown headings, embedded code blocks, attachment chips, thinking streams, tool activity, and Jev route/triage cards together; live Darcula and Light theme switches refresh all cards, popups, and modeless dialogs while preserving active code and chat selections.",
          "Darcula and Light contrast and layout: fixed Light-mode primary button text contrast, seamless JComboBox styling inside DsField in Darcula, Workload Designer layout overlap, read-only message carets, and copyable fallback links when the OS browser cannot be opened.",
          "Test stability: fixed CI Surefire memory overhead and Xvfb EDT race conditions in dialog and IntelliSense tests.",
        ],
      },
    ],
  },
  {
    version: "4.0.4",
    date: "December 6, 2026",
    major: "4.x",
    url: release("v4.0.4"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.3...v4.0.4",
    summary: "Feather Wand 4.0.4 adds multimodal vision with clipboard image paste and attachments, custom gateway and CLI subscription setup in Provider Setup, and live chat preferences.",
    sections: [
      {
        title: "Added",
        items: [
          "Paste as image and multimodal vision: paste screenshots from the clipboard (Ctrl+V or Cmd+V), drag and drop image files, or attach PNG, JPEG, GIF, and WebP files up to 5 MB. Vision payloads work across Chat and Agent Mode for supported models (Claude, OpenAI Chat Completions and Responses API, OpenRouter, Grok, Meta Muse, and Google Gemini) and persist across saved conversations; models without vision support show a brief inline notice without popups and omit image payloads cleanly.",
          "Taller chat composer: the chat input box starts at 3 rows by default and auto-expands up to 6 rows while clamping cleanly on shorter windows so the transcript remains visible.",
          "Custom endpoint and Gateway UI: configure custom OpenAI and Anthropic base URLs and gateway API keys directly in Provider Setup, with full reset support when fields are cleared.",
          "ChatGPT / Codex and Claude Code CLI setup: manage ChatGPT/Codex and Claude Code CLI subscriptions directly in Provider Setup with live installation checks, connection testing, and model refresh.",
          "Live Preferences submenu: toggle Agent Mode, Auto-approve tool calls, Anonymous usage telemetry, and open Provider Setup from the chat header menu without editing jmeter.properties.",
          "Remote welcome cards: welcome cards can refresh remotely with version-bound validation, coalesced background updates, and anonymous impression and click telemetry.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Base64 log redaction: image data URLs are redacted before logging HTTP error bodies.",
          "Headless CI documentation: added links in README.md to the qainsights/jmeter Docker image and PerfAction for headless runs.",
        ],
      },
    ],
  },
  {
    version: "4.0.3",
    date: "December 3, 2026",
    major: "4.x",
    url: release("v4.0.3"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.2...v4.0.3",
    summary: "Feather Wand 4.0.3 adds a feedback welcome card, stronger agentic transparency and undo handling, zoom-aware IntelliSense, and broad UI usability fixes.",
    sections: [
      {
        title: "Added",
        items: [
          "Feedback welcome card: the welcome screen adds a \"Help shape Feather Wand\" card beside the P95 Bench card, with a Share feedback action that opens the Feather Wand feedback form in your browser in both provider states.",
          "Agentic transparency and control: confirmation previews explain empty correlation stores, undo rewrites agent history so follow-up requests see the restored plan, and transcript selections stay highlighted when streaming completes.",
          "Zoom-aware IntelliSense: the @ suggestion popup scales with JMeter zoom and keeps its placement when the chat panel resizes.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Keyboard-only focus ring: buttons draw the focus ring only for keyboard focus, so mouse clicks no longer leave an outline around welcome links and other actions.",
          "Shared provider recovery: Chat and Agent Mode reuse one provider recovery path, and saved chat roles keep the Latest action visible.",
          "Consistency and theming: cross-surface theming and dialog polish, code selections survive look-and-feel updates, and chat selections and tree navigation refresh after edits.",
          "Onboarding and model picker: calmer onboarding and provider setup, empty model favorites stay hidden, whitespace is ignored in picker search, and Anthropic gateway discovery is fixed.",
          "Chat follow and scroll: the transcript keeps its scroll position and text selection while live output grows, and chat follow resumes through reply layout changes.",
          "Core usability: JSR223 shortcuts use the syntax editor undo history, refactors replace atomically, Markdown hover tips and Correlation Studio row approval shortcuts are fixed, scrollbar height and card metadata ellipsis are preserved, and the Free icon renders.",
        ],
      },
    ],
  },
  {
    version: "4.0.2",
    date: "December 1, 2026",
    major: "4.x",
    url: release("v4.0.2"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.1...v4.0.2",
    summary: "Feather Wand 4.0.2 adds deterministic CSV parameterization, a richer chat composer, and more reliable Agent Mode completion.",
    sections: [
      {
        title: "Added",
        items: [
          "Parameterize this: a deterministic CSV parameterization workflow in Feather Wand chat with precise, atomic replacements, safe CSV reuse, and undo.",
          "Parameterize in Agent Mode and MCP: the same deterministic parameterization is available as an Agent Mode and MCP tool.",
          "AI sample rows: the Parameterize dialog can generate private AI sample rows, validated against inferred numeric and boolean types.",
          "Rich composer: links and element mentions render as pills with official vector icons, hover details, and click-to-navigate, in a compact auto-growing shell.",
          "Composer undo: undo and redo route to chat when the text history is empty, and composer drafts are preserved when dispatching menu commands.",
          "P95 Bench welcome card: a new welcome card links to P95 Bench and stays visible on new chat, and the composer resizes with the chat panel.",
          "Header actions: What's new and testimonial actions in the Feather Wand header, with theme-aware icons.",
          "OpenAI Responses API: Agent Mode uses the Responses API for OpenAI reasoning models with follow-up turns; custom gateways stay on chat completions.",
          "Plan import tool: the new import_plan_content tool imports JMX plan content, rejects plan fragments, and restores the current plan when imports fail.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Agent completion: the agent is told how to finish, save, and set ramp-up, nudged to apply raw JMX plans, and respects declined tool confirmations.",
          "Element creation: agent-added elements are created with JMeter GUI defaults and placement checks, and controller GUI class mappings are corrected for JMeter 5.6.3.",
          "Agent property tools: property list keys and schema aliases are normalized, malformed list edits are rejected, and list callers are pointed to the scalar property updater.",
          "Telemetry: aggregate token usage reporting covers CLI chat and Gemini reasoning tokens, with capped pending totals.",
          "Browser launch: Linux tries the browser fallback after a Desktop launch failure.",
        ],
      },
    ],
  },
  {
    version: "4.0.1",
    date: "November 24, 2026",
    major: "4.x",
    url: release("v4.0.1"),
    compareUrl: "https://github.com/QAInsights/jmeter-ai/compare/v4.0.0...v4.0.1",
    summary: "Feather Wand 4.0.1 makes the first-run experience easier, adds a free chat path, and improves Agent Mode efficiency.",
    sections: [
      {
        title: "Added",
        items: [
          "Feather Wand Free: start chatting in JMeter without an account or API key. Free is selected by default when no other chat provider is configured, shows the remaining allowance, and is chat-only.",
          "First-run provider setup: when no provider is ready, Feather Wand opens a provider connection flow from the welcome screen. Users can choose Free or connect a supported provider without restarting JMeter.",
          "OpenCode V2: OpenCode chat supports the V2 CLI while retaining compatibility with V1.",
        ],
      },
      {
        title: "Improved",
        items: [
          "Agent Mode edits: literal HTTP request bodies are preserved, and JMeter properties use native property types.",
          "Usage visibility: per-turn request sizes and token usage appear in the JMeter log and Make it pass reports.",
          "Agent efficiency: stable Claude prompts use prompt caching on supported Anthropic endpoints, and unchanged large test trees are replaced by short notices instead of being resent.",
          "Telemetry dashboard: the adoption table now groups less common plugin versions under Other.",
        ],
      },
    ],
  },
  {
    version: "4.0.0",
    date: "November 4, 2026",
    major: "4.x",
    url: release("v4.0.0"),
    highlights: [
      "Introduced Workload Designer for building workload models visually, including deterministic workload shapes, AI workload suggestions, distributed capacity checks, non-HTTP sampler support, shell-specific commands, validation, and a Run action.",
      "Added Workload Preflight checks for issues such as blank CSV filenames and out-of-bounds workload values.",
      "Introduced Make it pass, a guarded agent workflow that runs a test plan, observes failures, iterates fixes, captures plan diffs, adds listeners and assertions, and reports progress inside JMeter.",
      "Added OpenRouter as a chat and Agent Mode provider.",
      "Added OpenCode as a subscription CLI provider.",
      "Added a unified Connect a provider dialog with live reload, provider logos, saved-key reuse, Smart routing, and Apple on-device panes.",
      "Added contextual chat starter cards for empty chats, including CSV-aware prompts.",
      "Reduced the plugin jar size by downloading the ONNX runtime on demand for the current platform.",
      "Expanded privacy-safe anonymous feature telemetry and PostHog forwarding in the telemetry worker.",
    ],
  },
  {
    version: "3.9.0",
    date: "October 23, 2026",
    major: "3.x",
    url: release("v3.9.0"),
    highlights: [
      "Added Apple Foundation Models as an on-device provider, with no API key or cloud dependency. Agent Mode remains disabled while this provider is selected.",
      "Added a short quick-start properties file for first-time users, including key-only setup, JSR223 refactor enablement, Gemini guidance, and Ollama notes.",
      "Hardened the Apple provider with helper hash verification, transient status reprobing, context-length guidance, and safer partial-output behavior.",
      "Improved telemetry accuracy for failed tool calls, declined confirmations, per-tool failure counters, and tool-name matching.",
      "Fixed Record and Donate header button sizing.",
    ],
  },
  {
    version: "3.8.9",
    date: "October 22, 2026",
    major: "3.x",
    url: release("v3.8.9"),
    highlights: [
      "Added MCP server support so external AI tools such as Claude Code, Cursor, and OpenAI Codex can inspect, navigate, and edit active JMeter test plans through standard tool calls.",
      "Added local Smart Routing with ONNX Runtime and EmbeddingGemma, without requiring Ollama or external API keys. Ollama embedding routing remains supported.",
      "Enabled Agent Mode by default and added a dedicated Stop button for safe cancellation between turns and tool calls.",
      "Added Extract this in View Results Tree response panes, creating configured Regular Expression, JSON Path, or Boundary Extractors under the target sampler.",
      "Added natural-language @sla parsing for response-time and error-rate assertions.",
      "Added severity scoring and confidence indicators to failure triage.",
      "Improved dependency isolation by relocating bundled Netty classes.",
      "Improved docking stability, chat-history reliability, CLI context handling, and process scoping.",
    ],
  },
  {
    version: "3.8.8",
    date: "October 12, 2026",
    major: "3.x",
    url: release("v3.8.8"),
    highlights: [
      "Added OpenAI and OpenRouter backends for Smart Routing and failure triage through the Decisions API.",
      "Surfaced real provider error messages in Agent Mode instead of generic failure text.",
      "Expanded anonymous telemetry for agent outcomes, tool calls, routing judgments, triage judgments, provider errors, model metadata, and backend configuration.",
      "Added telemetry-worker reporting for retention, version adoption, Java, architecture, agent, model, Decisions backend, and grouped feature usage.",
      "Improved Jev behavior when no valid TypeSafe key is configured.",
      "Fixed CSV shareMode validation and prevented chat questions from reaching the element parser.",
      "Documented missing configuration properties and improved CI reliability for Swing tests.",
    ],
  },
  {
    version: "3.8.6",
    date: "September 30, 2026",
    major: "3.x",
    url: release("v3.8.6"),
    highlights: [
      "Added anonymous usage telemetry, enabled by default with clear opt-out controls. The daily ping contains a random install id, plugin, JMeter, Java, OS, CPU, and feature counters. It does not collect prompts, generated content, or test-plan data.",
      "Added the Cloudflare Workers and D1 telemetry backend.",
      "Added extensive coverage for agent dispatch, error paths, recording, correlation, element management, test-plan reload, think-time clamping, optimization, subscription CLI failures, and provider streaming.",
    ],
  },
  {
    version: "3.8.5",
    date: "September 19, 2026",
    major: "3.x",
    url: release("v3.8.5"),
    highlights: [
      "Added optional Jev smart routing through TypeSafe, classifying Agent Mode requests into focused tool packs.",
      "Added mid-run tool expansion through an expand_tools escape hatch, allowing the agent to grow a focused tool set safely.",
      "Added Jev failure triage for connection, timeout, HTTP status, authentication, assertion, script, and configuration failures.",
      "Kept Jev advisory-only and disabled by default behind explicit configuration flags.",
      "Improved transcript cards and extracted agent command execution into a dedicated runner.",
    ],
  },
  {
    version: "3.8.4",
    date: "September 17, 2026",
    major: "3.x",
    url: release("v3.8.4"),
    highlights: [
      "Added per-turn token usage logging for Agent Mode.",
      "Improved Gemini quota handling with clearer 429 explanations in chat streaming and worker error paths.",
      "Added configurable SDK retries for AI providers.",
      "Added a GUI-testing workflow for validating Feather Wand against a local gateway stub.",
    ],
  },
  {
    version: "3.8.3",
    date: "September 14, 2026",
    major: "3.x",
    url: release("v3.8.3"),
    highlights: [
      "Enabled Agent Mode for DeepSeek, Grok, and Meta Muse.",
      "Raised the default agent iteration limit to 16 and raised agent and recording caps to 500.",
      "Made the recording iteration cap configurable.",
      "Improved agent validation by rejecting unknown property keys and defaulting HTTP samplers to GET.",
      "Refreshed the model-capability catalog.",
      "Documented corporate LLM gateway configuration and troubleshooting.",
      "Updated test dependencies for newer JDKs.",
    ],
  },
  {
    version: "3.8.2",
    date: "September 2, 2026",
    major: "3.x",
    url: release("v3.8.2"),
    highlights: [
      "Added an explicit Chat and Agent mode selector. Chat remains the safe default, and JMeter tool calls require Agent mode.",
      "Added support for OpenAI-compatible and Anthropic-compatible gateways with custom base URLs, headers, and configured model lists.",
      "Added header-only gateway authentication and plaintext HTTP warnings.",
      "Improved gateway model discovery and filtering.",
      "Refreshed the vendored model-capability catalog.",
      "Updated provider setup guidance and screenshots.",
    ],
  },
  {
    version: "3.8.1",
    date: "August 26, 2026",
    major: "3.x",
    url: release("v3.8.1"),
    highlights: [
      "Added ChatGPT, Codex, and Claude Code subscription providers using authentication managed by the local CLI.",
      "Added sign-in status and actions in the model picker, custom model ids, bounded history replay, cancellation, and lifecycle hardening.",
      "Modernized the chat and model-picker UI with search, provider metadata, context and cost details, favorites, recents, reasoning controls, attachments, context status, and Send or Stop actions.",
      "Introduced unified Feather Wand branding across the README, Run menu, toolbar, chat, terminal, and assistant messages.",
      "Fixed picker layout, custom-model dialog ownership, duplicate failed-CLI calls, and selected-model readability.",
    ],
  },
  {
    version: "3.8.0",
    date: "August 16, 2026",
    major: "3.x",
    url: release("v3.8.0"),
    highlights: [
      "Added Google Gemini support for Agent Mode using the same tool registry, system prompt, safety gates, and iteration limits as Claude and OpenAI.",
      "Added Gemini thinking-effort configuration for supported reasoning models.",
      "Changed new Thread Groups to default to one thread and a one-second ramp-up.",
      "Reworked the Donate button into a native-style control with animated gradient treatment.",
      "Fixed Gemini tool-call id handling and blocked or empty response handling.",
    ],
  },
  {
    version: "3.7.0",
    date: "August 15, 2026",
    major: "3.x",
    url: release("v3.7.0"),
    highlights: [
      "Restored the self-contained jar on Maven Central after thin artifacts in 3.5.0 and 3.6.1 caused runtime dependency failures.",
      "Added conversation persistence and Markdown or HTML export.",
      "Added context and cost statistics, review hardening, and Shift+Enter newline support.",
      "Added impact previews to destructive-tool confirmation dialogs.",
      "Added a prompt library with an @prompts picker.",
      "Moved the vendored model-capability catalog to daily refreshes.",
    ],
  },
  {
    version: "3.6.1",
    date: "August 6, 2026",
    major: "3.x",
    url: release("v3.6.1"),
    highlights: [
      "Improved the model selector with anchored search, pinned models, recent models, and cost or context metadata.",
      "Added onboarding and UX polish with review hardening.",
      "Patched dependency security alerts through Jackson and Log4j updates.",
      "Adjusted release packaging for Maven Central. Commit history shows the shaded-artifact split introduced here was later corrected in v3.7.0.",
    ],
  },
  {
    version: "3.4.0",
    date: "August 3, 2026",
    major: "3.x",
    url: release("v3.4.0"),
    highlights: [
      "Added file attachments for chat through paperclip selection, drag and drop, paste, smart digests, and inline context.",
      "Improved the input composer with a ChatGPT-style interaction model.",
      "Added an agent-run Thoughts card and agent effort override.",
      "Switched Meta Muse to the Responses API for visible reasoning summaries.",
      "Improved recording documentation, retention sweep behavior, and think-time parsing.",
      "Updated pet interactions, donation UI, screenshots, and general UI polish.",
    ],
  },
  {
    version: "3.1.0",
    date: "August 2, 2026",
    major: "3.x",
    url: release("v3.1.0"),
    highlights: [
      "Modernized chat with theme-aware colors, a polished composer, styled chat turns, richer Markdown, bubbles, and collapsible agent activity.",
      "Added a card-based transcript layout.",
      "Documented the agent tool-calling provider comparison matrix.",
      "Documented missing CLI enable flags and terminal skip reasons.",
      "Fixed assorted UI and terminal behavior issues.",
    ],
  },
  {
    version: "3.0.6",
    date: "July 29, 2026",
    major: "3.x",
    url: release("v3.0.6"),
    highlights: [
      "Added AI-driven browser recording using Playwright and Claude.",
      "Added an MCP client workflow for recording.",
      "Added animated JMeter pets, including quill, monkey, glim, and peacock sprites.",
      "Removed dead blind-planner and HAR-converter code from the recording workflow.",
    ],
  },
  {
    version: "3.0.4",
    date: "July 26, 2026",
    major: "3.x",
    url: release("v3.0.4"),
    highlights: ["Added OpenAI tool-calling support for Agent Mode."],
  },
  {
    version: "3.0.3",
    date: "July 17, 2026",
    major: "3.x",
    url: release("v3.0.3"),
    highlights: [
      "Added AWS Bedrock integration through the Converse API.",
      "Expanded multi-provider model support and documented Bedrock configuration.",
    ],
  },
  {
    version: "3.0.2",
    date: "July 16, 2026",
    major: "3.x",
    url: release("v3.0.2"),
    highlights: [
      "Added Meta Muse support.",
      "Added @testplan command context integration.",
    ],
  },
  {
    version: "3.0.1",
    date: "July 16, 2026",
    major: "3.x",
    url: release("v3.0.1"),
    highlights: [
      "Added x.ai Grok chat and CLI support.",
      "Fixed terminal font configuration and CJK fallback behavior.",
      "Fixed UI sequencing race conditions in the embedded terminal flow.",
    ],
  },
  {
    version: "3.0.0",
    date: "July 13, 2026",
    major: "3.x",
    url: release("3.0.0"),
    highlights: [
      "Introduced the first agent-mode tool-calling workflow for JMeter test plans.",
      "Added tools for reading and editing test plans, including element creation, duplication, renaming, reordering, opening, saving, correlation discovery and application, and test-result inspection.",
      "Added an animated agent-activity glow in the JMeter tree during tool calls.",
      "Added an end-to-end agent test harness and user-facing Agent Mode documentation.",
      "Established the foundation for later multi-provider agent support.",
    ],
  },
  {
    version: "2.0.9",
    date: "June 10, 2026",
    major: "2.x",
    url: release("v2.0.9"),
    highlights: [
      "Added Claude Fable support.",
      "Added a polished animated gradient treatment.",
      "Improved correlation detection and initialized correlation-engine regression coverage.",
      "Fixed build metadata and miscellaneous issues.",
    ],
  },
  {
    version: "2.0.8",
    date: "May 26, 2026",
    major: "2.x",
    url: release("v2.0.8"),
    highlights: [
      "Added Antigravity CLI support.",
      "Added Google Gemini support.",
      "Added GitHub Copilot CLI adapter coverage.",
      "Improved correlation detection.",
      "Removed Gemini CLI from the embedded CLI path while retaining Gemini model support through the provider integration.",
    ],
  },
  {
    version: "2.0.7",
    date: "May 14, 2026",
    major: "2.x",
    url: release("v2.0.7"),
    highlights: [
      "Added DeepSeek support.",
      "Published the plugin through the Maven repository workflow.",
      "Added the initial correlation architecture.",
    ],
  },
  {
    version: "2.0.6",
    date: "May 5, 2026",
    major: "2.x",
    url: release("v2.0.6"),
    highlights: [
      "Added support for multiple AI CLIs, including Claude Code, OpenAI Codex CLI, Gemini CLI, and OpenCode.",
      "Introduced an adapter pattern for embedded AI CLI integrations.",
      "Added response chime audio notifications.",
      "Added unit coverage for response chime behavior.",
    ],
  },
  {
    version: "2.0.5",
    date: "May 2, 2026",
    major: "2.x",
    url: release("v2.0.5"),
    highlights: [
      "Added streaming AI responses for Claude and OpenAI.",
      "Fixed Chinese-character rendering issues.",
      "Improved code-block behavior, tests, OpenAI SDK usage, and minor UI details.",
    ],
  },
  {
    version: "2.0.4",
    date: "April 13, 2026",
    major: "2.x",
    url: release("v2.0.4"),
    highlights: [
      "Refactored the AI chat panel and supporting services.",
      "Added donation support.",
      "Fixed OpenAI service behavior.",
      "Removed obsolete element-suggestion code.",
    ],
  },
  {
    version: "2.0.3",
    date: "March 27, 2026",
    major: "2.x",
    url: release("v2.0.3"),
    highlights: ["Fixed dark and light theme conflicts."],
  },
  {
    version: "2.0.2",
    date: "March 23, 2026",
    major: "2.x",
    url: release("v2.0.2"),
    highlights: [
      "Added Ollama model support, including thinking behavior.",
      "Added the system prompt foundation for local-model interactions.",
      "Expanded the chat panel for Ollama-driven linting, optimization, and wrapping workflows.",
    ],
  },
  {
    version: "2.0.1",
    date: "March 2, 2026",
    major: "2.x",
    url: release("v2.0.1"),
    highlights: [
      "Fixed macOS launch behavior.",
      "Expanded Claude binary discovery across Windows, Linux, and macOS paths.",
      "Documented Claude Code installation.",
    ],
  },
  {
    version: "2.0.0",
    date: "February 28, 2026",
    major: "2.x",
    url: release("v2.0.0"),
    highlights: [
      "Added Claude Code integration inside JMeter.",
      "Introduced an embedded Claude Code panel and terminal workflow.",
      "Added CLI binary discovery, test-plan serialization, and context handoff.",
      "Fixed element refresh and Run button behavior.",
    ],
  },
  {
    version: "1.0.10",
    date: "April 16, 2025",
    major: "1.x",
    url: release("v1.0.10"),
    highlights: [
      "Added IntelliSense for chat commands.",
      "Improved @code and @usage interactions.",
      "Polish focused on faster command discovery inside chat.",
    ],
  },
  {
    version: "1.0.9",
    date: "April 6, 2025",
    major: "1.x",
    url: release("v1.0.9"),
    highlights: [
      "Added right-click JSR223 code refactoring.",
      "Added configurable AI refactoring properties.",
      "Added JUnit 5 and Mockito test coverage for the code refactorer.",
      "Improved multi-model service integration.",
      "Fixed dependency issues.",
    ],
  },
  {
    version: "1.0.8",
    date: "March 30, 2025",
    major: "1.x",
    url: release("v1.0.8"),
    highlights: [
      "Removed redundant error logging in the code command handler.",
      "Minor stability cleanup.",
    ],
  },
  {
    version: "1.0.7",
    date: "March 27, 2025",
    major: "1.x",
    url: release("v1.0.7"),
    highlights: [
      "Added the @usage command.",
      "Updated user documentation.",
    ],
  },
  {
    version: "1.0.6",
    date: "March 23, 2025",
    major: "1.x",
    url: release("v1.0.6"),
    highlights: [
      "Added OpenAI integration.",
      "Added the @wrap workflow.",
      "Refactored AI service architecture for multiple providers.",
      "Updated Claude model configuration.",
      "Fixed OpenAI model loading.",
    ],
  },
  {
    version: "1.0.5",
    date: "March 21, 2025",
    major: "1.x",
    url: release("v1.0.5"),
    highlights: [
      "Added @code for code-oriented assistance.",
      "Added @lint for AI-powered element renaming.",
      "Fixed zoom-in and zoom-out behavior.",
      "Fixed renaming issues.",
      "Added redo operations and continued UI refactoring.",
    ],
  },
  {
    version: "1.0.4",
    date: "March 15, 2025",
    major: "1.x",
    url: release("v1.0.4"),
    highlights: ["Added navigation buttons."],
  },
  {
    version: "1.0.3",
    date: "March 14, 2025",
    major: "1.x",
    url: release("v1.0.3"),
    highlights: [
      "Added natural-language JMeter element creation.",
      "Expanded element-type mapping and synonym matching.",
      "Added @optimize for element-specific performance recommendations.",
      "Improved support for JMeter elements and cross-platform run scripts.",
    ],
  },
  {
    version: "1.0.2",
    date: "March 6, 2025",
    major: "1.x",
    url: release("v1.0.2"),
    highlights: [
      "Updated JMeter core support to 5.6.3.",
      "Improved JSR223 element mapping, TestBeanGUI behavior, and placement validation.",
      "Improved multi-instruction message handling.",
      "Fixed recognition of abbreviated HTTP request commands.",
      "Fixed simple messages not reaching the AI.",
      "Updated the welcome message with Groovy scripting help.",
    ],
  },
  {
    version: "0.0.1",
    date: "March 3, 2025",
    major: "Initial",
    url: release("v0.0.1"),
    highlights: [
      "Introduced the first Feather Wand prototype for AI-assisted JMeter test-plan work.",
      "Included chat-driven element suggestions, @this notation, split-pane interaction, CSV Data Set fixes, token and cursor handling improvements, and initial UI alignment work.",
    ],
  },
];

export const changelogMajors = ["4.x", "3.x", "2.x", "1.x", "Initial"] as const;

export const changelogNoteCount = (entry: ChangelogEntry) =>
  (entry.highlights?.length ?? 0) +
  (entry.sections?.reduce((count, section) => count + section.items.length, 0) ?? 0);

export const changelogStats = {
  releaseCount: changelogEntries.length,
  latestVersion: changelogEntries[0].version,
  latestDate: changelogEntries[0].date,
  firstVersion: changelogEntries[changelogEntries.length - 1].version,
};
