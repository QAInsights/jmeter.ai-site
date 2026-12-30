export const SKILL_MAX_CHARS = 16_384;
export const SKILL_DESCRIPTION_MAX_CHARS = 240;
export const SKILL_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const SKILL_CATEGORIES = [
  "Samplers",
  "Config Elements",
  "Correlation & Assertions",
  "Timers & Workload",
  "Auth & Scripting",
  "CLI, CI/CD & Triage",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];
export type SkillStatus = "importable" | "builtin";

export interface SkillReference {
  path: string;
  filename: string;
  content: string;
}

export interface SkillEntry {
  slug: string;
  title: string;
  category: SkillCategory;
  status: SkillStatus;
  description: string;
  elements: string[];
  skillMd: string;
  references: SkillReference[];
}

export const skills: SkillEntry[] = [
  {
    slug: "http-rest-api-testing",
    title: "HTTP & REST API Testing",
    category: "Samplers",
    status: "importable",
    description:
      "Design resilient HTTP/REST samplers with HTTP Request Defaults, Header Manager, keep-alive, and timeout hygiene.",
    elements: ["HTTP Request", "HTTP Request Defaults", "HTTP Header Manager"],
    skillMd: `---
name: http-rest-api-testing
description: Design resilient HTTP/REST samplers with HTTP Request Defaults, Header Manager, keep-alive, and timeout hygiene.
---

# HTTP & REST API Testing in JMeter

Use this skill when building, reviewing, or refactoring REST API test plans in Apache JMeter.

## Workflow
1. Add one **HTTP Request Defaults** at Thread Group or Test Plan scope for protocol, host, port, and timeouts.
2. Externalize environment values using \`\${__P(baseUrl,api.example.com)}\` rather than hardcoding hosts.
3. Use \`HttpClient4\` implementation and enable **Use KeepAlive** unless specifically benchmarking TCP handshakes.
4. Set explicit Connect Timeout (\`5000\` ms) and Response Timeout (\`15000\` ms) so hung sockets never stall threads.
5. Place shared headers (\`Content-Type\`, \`Accept\`) in an **HTTP Header Manager** rather than duplicating them per sampler.
6. Name samplers with bounded cardinality (for example, \`GET /orders/{id}\`) instead of interpolating unique IDs into sampler labels.
7. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="http-defaults.md"\` for recommended defaults and REST payload patterns.

## Guardrails
- Never leave Response Timeout blank on load tests.
- Avoid enabling **Retrieve All Embedded Resources** for pure API benchmarks.
- Do not embed unique query values in sampler names; it blows up HTML dashboard aggregation.
`,
    references: [
      {
        path: "references/http-defaults.md",
        filename: "http-defaults.md",
        content: `# HTTP Request Defaults & REST Patterns

## Baseline Configuration
| Setting | Recommended Value | Why |
| :--- | :--- | :--- |
| Implementation | HttpClient4 | Accurate keep-alive, pooling, and timeout behavior |
| Connect Timeout | 5000 ms | Fails fast on DNS/TCP saturation |
| Response Timeout | 15000 ms | Prevents worker threads hanging indefinitely |
| Content Encoding | UTF-8 | Consistent JSON serialization across OSes |
| Use KeepAlive | true | Matches modern HTTP/1.1 connection reuse |

## Header Manager Scope
- Test Plan / Thread Group: \`Accept: application/json\`, \`User-Agent\`
- POST/PUT/PATCH Controller or Sampler: \`Content-Type: application/json\`
- Authenticated Subtree: \`Authorization: Bearer \${access_token}\`

## JSON Body Example
Set Body Data on the HTTP Request sampler and avoid setting Parameters simultaneously:

\`\`\`json
{
  "customerId": "\${customerId}",
  "sku": "\${sku}",
  "quantity": 1
}
\`\`\`
`,
      },
    ],
  },
  {
    slug: "graphql-api-testing",
    title: "GraphQL API Testing",
    category: "Samplers",
    status: "importable",
    description:
      "Test GraphQL endpoints via HTTP JSON POST with operationName, variables, and assertions that catch HTTP 200 errors[].",
    elements: ["HTTP Request", "GraphQL HTTP Request", "JSON Assertion"],
    skillMd: `---
name: graphql-api-testing
description: Test GraphQL endpoints via HTTP JSON POST with operationName, variables, and assertions that catch HTTP 200 errors[].
---

# GraphQL API Testing in JMeter

Use this skill when creating or auditing JMeter plans targeting GraphQL APIs.

## Workflow
1. Use a dedicated sampler per GraphQL operation and name it after the operation (for example, \`GQL GetOrderSummary\`).
2. Send \`POST\` with \`Content-Type: application/json\`, a static query string, \`operationName\`, and parameterized \`variables\`.
3. Add a **Response Assertion** for HTTP \`200\` **and** assert that the body does not contain a non-empty \`errors\` array.
4. Extract IDs and tokens from \`$.data.<field>\` with a **JSON Extractor** and provide \`NOT_FOUND\` as the default value.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="graphql-assertions.md"\` for JSON/JMESPath assertion templates.

## Guardrails
- Never rely on HTTP 200 alone: GraphQL returns HTTP 200 for resolver, auth, and validation errors.
- Avoid putting dynamic IDs directly inside the query document; pass them in \`variables\` so server query caching stays effective.
`,
    references: [
      {
        path: "references/graphql-assertions.md",
        filename: "graphql-assertions.md",
        content: `# GraphQL Assertion Templates

## Request Payload Shape
\`\`\`json
{
  "operationName": "GetOrder",
  "variables": { "orderId": "\${orderId}" },
  "query": "query GetOrder($orderId: ID!) { order(id: $orderId) { id status } }"
}
\`\`\`

## Catching Soft Errors (HTTP 200)
- **JSON JMESPath Assertion**: \`length(errors || \\\`[]\\\`) == \\\`0\\\`\`
- **Response Assertion** (NOT Contains): \`"errors":[\`
- **JSON Assertion**: check \`$.data.order.id\` exists and is not null.

## Sampler Naming Convention
- Queries: \`GQL Q GetOrder\`
- Mutations: \`GQL M CreateOrder\`
`,
      },
    ],
  },
  {
    slug: "jdbc-database-testing",
    title: "JDBC Database Testing",
    category: "Samplers",
    status: "importable",
    description:
      "Benchmark relational databases with JDBC Connection Configuration pool sizing and Prepared Select/Update statements.",
    elements: ["JDBC Connection Configuration", "JDBC Request"],
    skillMd: `---
name: jdbc-database-testing
description: Benchmark relational databases with JDBC Connection Configuration pool sizing and Prepared Select/Update statements.
---

# JDBC Database Testing in JMeter

Use this skill when building database load tests using JMeter's JDBC elements.

## Workflow
1. Define a single **JDBC Connection Configuration** per target database with a clear **Variable Name** (for example, \`appDb\`).
2. Externalize JDBC URL, driver class, username, and password via \`\${__P(...)}\`. Never commit credentials in \`.jmx\` files.
3. Size **Max Number of Connections** intentionally to model your application's connection pool (not blindly equal to thread count).
4. Set **Query Type** to \`Prepared Select Statement\` or \`Prepared Update Statement\` and pass inputs through **Parameter values** and **Parameter types**.
5. Set **Query Timeout** (seconds) and **Limit ResultSet** when validating large reads so JMeter memory stays bounded.
6. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="pool-sizing.md"\` for pool tuning notes and validation queries.

## Guardrails
- Avoid string concatenation with \`\${var}\` inside SQL bodies; it defeats database execution plan caching and skews measurements.
- Confirm the JDBC driver JAR is installed in \`$JMETER_HOME/lib\`.
`,
    references: [
      {
        path: "references/pool-sizing.md",
        filename: "pool-sizing.md",
        content: `# JDBC Pool Sizing & Query Hygiene

## Pool Sizing Rules
- **App-equivalent test**: Match app pool size (for example, 10-30 per instance) to expose pool contention honestly.
- **DB-saturation test**: Start small and step pool size upward while watching wait time, CPU, and IOPS.
- **Validation Query**: Use \`SELECT 1\` (PostgreSQL/MySQL) or \`SELECT 1 FROM DUAL\` (Oracle).

## Parameterized Example
- Query Type: \`Prepared Select Statement\`
- SQL: \`SELECT id, status FROM orders WHERE customer_id = ? LIMIT 20\`
- Parameter values: \`\${customerId}\`
- Parameter types: \`VARCHAR\`
- Result variable name: \`orderRows\`
`,
      },
    ],
  },
  {
    slug: "grpc-api-testing",
    title: "gRPC API Testing",
    category: "Samplers",
    status: "importable",
    description:
      "Configure gRPC Request samplers with proto sources, metadata headers, deadlines, and unary vs streaming caveats.",
    elements: ["gRPC Request", "CSV Data Set Config"],
    skillMd: `---
name: grpc-api-testing
description: Configure gRPC Request samplers with proto sources, metadata headers, deadlines, and unary vs streaming caveats.
---

# gRPC API Testing in JMeter

Use this skill when designing load tests against gRPC services with JMeter's gRPC Request plugin.

## Workflow
1. Confirm the server host, port, TLS mode, and \`.proto\` path (or reflection availability) before generating samplers.
2. Externalize \`grpc.host\`, \`grpc.port\`, and \`grpc.deadlineMs\` via \`\${__P(...)}\`.
3. Reuse channel connections where supported by the plugin version; avoid creating a new TLS handshake per call unless testing connection churn.
4. Set explicit request **Deadline** values matching client SLA timeouts.
5. Pass auth tokens and trace IDs via **Metadata** (lowercase keys, for example, \`authorization: Bearer \${access_token}\`).
6. Assert both gRPC status (\`OK\`) and expected payload fields.
7. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="grpc-metadata.md"\` for metadata and status checklists.

## Guardrails
- Check whether the target RPC is unary or streaming before estimating RPS and thread counts.
- Verify the gRPC plugin is installed on all local and distributed load generators.
`,
    references: [
      {
        path: "references/grpc-metadata.md",
        filename: "grpc-metadata.md",
        content: `# gRPC Metadata & Status Checklist

## Common Metadata Keys
HTTP/2 metadata keys must be lowercase:
- \`authorization\`: \`Bearer \${access_token}\`
- \`x-request-id\`: \`\${__UUID()}\`
- \`x-tenant-id\`: \`\${tenantId}\`

## Status Codes to Watch
| Status | Code | Signal |
| :--- | :--- | :--- |
| \`OK\` | 0 | Expected healthy response |
| \`INVALID_ARGUMENT\` | 3 | Bad test payload or missing CSV field |
| \`DEADLINE_EXCEEDED\` | 4 | Timeout or downstream saturation |
| \`UNAUTHENTICATED\` | 16 | Expired bearer token |
| \`RESOURCE_EXHAUSTED\` | 8 | Rate limit or flow-control backpressure |
`,
      },
    ],
  },
  {
    slug: "kafka-messaging-testing",
    title: "Kafka Messaging Testing",
    category: "Samplers",
    status: "importable",
    description:
      "Build Kafka Producer and Consumer load tests with serializer, acks, batching, and client-reuse best practices.",
    elements: ["Kafka Producer Sampler", "JSR223 Sampler", "CSV Data Set Config"],
    skillMd: `---
name: kafka-messaging-testing
description: Build Kafka Producer and Consumer load tests with serializer, acks, batching, and client-reuse best practices.
---

# Kafka Messaging Testing in JMeter

Use this skill when generating or reviewing Kafka load tests in Apache JMeter.

## Workflow
1. Externalize \`bootstrap.servers\`, topic names, security protocol, and auth values with \`\${__P(...)}\`.
2. Reuse a thread-safe \`KafkaProducer\` instance across iterations (initialize in \`setUp Thread Group\` or per-thread lifecycle, never per message).
3. Configure \`acks\`, \`linger.ms\`, \`batch.size\`, and \`compression.type\` to match production producers instead of silently benchmarking defaults.
4. Vary message keys intentionally so load distributes across partitions instead of hot-spotting a single partition.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="kafka-tuning.md"\` for producer config profiles.

## Guardrails
- Never close and recreate a \`KafkaProducer\` inside the hot sampler loop.
- Avoid putting secrets (SASL passwords, keystores) inside \`.jmx\` literals.
`,
    references: [
      {
        path: "references/kafka-tuning.md",
        filename: "kafka-tuning.md",
        content: `# Kafka Producer Profiles

| Profile | acks | linger.ms | batch.size | compression.type |
| :--- | :--- | :--- | :--- | :--- |
| Durability | all | 5 | 32768 | lz4 |
| Balanced | all | 10 | 65536 | zstd |
| Low Latency | 1 | 0 | 16384 | none |

## Error Handling Notes
- Always await send futures or handle callback exceptions explicitly.
- Record broker failures via \`SampleResult.setSuccessful(false)\` and \`SampleResult.setResponseMessage(ex.getMessage())\`.
- Track consumer lag alongside producer throughput to confirm end-to-end stability.
`,
      },
    ],
  },
  {
    slug: "csv-data-parameterization",
    title: "CSV Data Parameterization",
    category: "Config Elements",
    status: "importable",
    description:
      "Configure CSV Data Set Config sharing modes, recycle/stop-thread rules, and unique test-data partitioning.",
    elements: ["CSV Data Set Config"],
    skillMd: `---
name: csv-data-parameterization
description: Configure CSV Data Set Config sharing modes, recycle/stop-thread rules, and unique test-data partitioning.
---

# CSV Data Parameterization in JMeter

Use this skill when configuring dynamic test data via **CSV Data Set Config**.

## Workflow
1. Always store CSV paths via \`\${__P(dataFile,data/users.csv)}\` with relative paths for portability across local and CI runs.
2. Specify \`fileEncoding\` as \`UTF-8\` and declare explicit **Variable Names** when CSV headers should not be consumed as data (or set **Ignore first line** = \`true\`).
3. Choose **Sharing mode** deliberately:
   - \`All threads\` (default): each row goes to the next requesting thread across the plan (best for unique user credentials).
   - \`Current thread group\`: isolates rows per Thread Group.
   - \`Current thread\`: each virtual user replays the entire CSV from row 1.
4. Set **Recycle on EOF** and **Stop thread on EOF** together:
   - Unique single-use data: \`recycle = false\`, \`stopThread = true\`.
   - Reusable pool: \`recycle = true\`, \`stopThread = false\`.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="sharing-modes.md"\` for distributed generator partitioning strategies.

## Guardrails
- Check row count vs \`num_threads * iterations\` so unique datasets do not exhaust unexpectedly mid-run.
- Avoid using absolute Windows/macOS paths in committed \`.jmx\` files.
`,
    references: [
      {
        path: "references/sharing-modes.md",
        filename: "sharing-modes.md",
        content: `# CSV Sharing Modes & Distributed Splitting

| Use Case | Recycle on EOF | Stop Thread on EOF | Sharing Mode |
| :--- | :--- | :--- | :--- |
| One-time order IDs | false | true | All threads |
| Login credentials (no reuse) | false | true | Current thread group |
| Search catalog terms | true | false | All threads |
| Per-user journey replay | true | false | Current thread |

## Distributed Runs
Split large CSV files ahead of execution (one shard per load generator) using the same relative filename on each worker node so nodes do not collide on identical rows.

## Quoting & Delimiters
- Set **Allow quoted data?** = \`true\` if CSV values can contain commas.
- Prefer UTF-8 without BOM so the first column name or value is never prefixed with an invisible character.
`,
      },
    ],
  },
  {
    slug: "http-session-and-browser-managers",
    title: "HTTP Session & Browser Managers",
    category: "Config Elements",
    status: "importable",
    description:
      "Configure HTTP Cookie Manager, Cache Manager, Header Manager, and DNS Cache Manager with proper per-iteration clearing.",
    elements: ["HTTP Cookie Manager", "HTTP Cache Manager", "DNS Cache Manager"],
    skillMd: `---
name: http-session-and-browser-managers
description: Configure HTTP Cookie Manager, Cache Manager, Header Manager, and DNS Cache Manager with proper per-iteration clearing.
---

# HTTP Session & Browser Managers

Use this skill when deciding which HTTP Config Managers belong in a web or API test plan.

## Workflow
1. Add **HTTP Cookie Manager** for cookie/session-based web apps and set **Clear cookies each iteration?** based on whether each loop models a new visitor (\`true\`) or returning user (\`false\`).
2. Add **HTTP Cache Manager** for browser-like web tests so \`ETag\`, \`Last-Modified\`, and \`Cache-Control\` headers avoid over-testing static assets.
3. Add **DNS Cache Manager** when testing behind CDNs, ALBs, or multi-region DNS so JMeter does not pin all threads to a single JVM-cached IP.
4. Keep **HTTP Header Manager** scoped cleanly so auth and content-type headers do not leak across unrelated third-party requests.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="browser-sim.md"\` for web vs pure-API manager presets.

## Guardrails
- Omit Cookie Manager and Cache Manager on stateless bearer-token APIs unless endpoints explicitly emit session cookies.
- Avoid enabling DNS Cache Manager custom resolvers without verifying reachability from load generators.
`,
    references: [
      {
        path: "references/browser-sim.md",
        filename: "browser-sim.md",
        content: `# Web vs API Manager Presets

| Manager | Stateful Web App | Stateless REST API |
| :--- | :--- | :--- |
| HTTP Request Defaults | Required | Required |
| HTTP Header Manager | Required | Required |
| HTTP Cookie Manager | Required (clear each iteration if new user) | Optional |
| HTTP Cache Manager | Recommended | Omit |
| DNS Cache Manager | Recommended (cloud/CDN) | Recommended (cloud/CDN) |

## Cookie Policy Notes
- Default \`standard\` policy handles most modern cookies.
- Check **Clear cache each iteration?** when simulating first-time page loads; leave it \`false\` for repeat visits.
`,
      },
    ],
  },
  {
    slug: "properties-and-environment-config",
    title: "Properties & Environment Config",
    category: "Config Elements",
    status: "importable",
    description:
      "Separate User Defined Variables from __P() properties for environment-agnostic JMX plans using -J and -G CLI overrides.",
    elements: ["User Defined Variables", "Property Display"],
    skillMd: `---
name: properties-and-environment-config
description: Separate User Defined Variables from __P() properties for environment-agnostic JMX plans using -J and -G CLI overrides.
---

# Properties & Environment Config

Use this skill when making a \`.jmx\` test plan portable across local GUI debugging, staging, and CI/CD runs.

## Workflow
1. Use \`\${__P(propName,defaultValue)}\` for anything overridden at runtime: host, port, threads, ramp-up, duration, target RPS, and data file paths.
2. Put derived or static constants in **User Defined Variables (UDV)** referencing those \`__P()\` defaults.
3. Remember scope differences:
   - \`vars\` (UDV / extractors): thread-local, mutable per virtual user.
   - \`props\` (\`-J\` / \`-G\` / \`__P()\`): JVM-global, shared across all Thread Groups.
4. Use \`-Jkey=val\` for local non-GUI runs and \`-Gkey=val\` (or \`-Genv.properties\`) for distributed remote runs.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="cli-properties.md"\` for a starter \`env.properties\` template.

## Guardrails
- Never hardcode secrets or production tokens as default values in \`\${__P(...)}\`.
- Avoid mutating \`props\` inside hot loops without synchronization.
`,
    references: [
      {
        path: "references/cli-properties.md",
        filename: "cli-properties.md",
        content: `# Starter Properties Template

\`\`\`properties
env.protocol=https
env.host=staging-api.example.com
env.port=443
load.threads=50
load.rampUp=120
load.duration=600
data.usersCsv=data/staging-users.csv
\`\`\`

Pass locally with:
\`\`\`bash
jmeter -n -t test.jmx -q env.properties -Jload.threads=100 -l results.jtl
\`\`\`

Pass to remote workers with:
\`\`\`bash
jmeter -n -t test.jmx -Genv.properties -Gload.threads=100 -R worker1,worker2 -l results.jtl
\`\`\`
`,
      },
    ],
  },
  {
    slug: "json-regex-correlation",
    title: "JSON & Regex Correlation",
    category: "Correlation & Assertions",
    status: "importable",
    description:
      "Extract dynamic tokens and IDs using JSON Extractor, JMESPath, Boundary Extractor, and safe regex patterns.",
    elements: ["JSON Extractor", "Boundary Extractor", "Regular Expression Extractor"],
    skillMd: `---
name: json-regex-correlation
description: Extract dynamic tokens and IDs using JSON Extractor, JMESPath, Boundary Extractor, and safe regex patterns.
---

# JSON, Boundary & Regex Correlation

Use this skill when extracting dynamic server values (IDs, CSRF tokens, pagination cursors) between dependent samplers.

## Workflow
1. Choose the fastest, least brittle extractor for the payload format:
   - JSON responses: **JSON Extractor** (\`$.data.id\`) or **JSON JMESPath Extractor**.
   - Simple delimited text or HTML attributes: **Boundary Extractor** (faster and safer than regex).
   - Complex text patterns: **Regular Expression Extractor** with anchored, non-greedy captures.
2. Always set a sentinel **Default Value** such as \`NOT_FOUND\` (never leave it blank) so missing correlations fail loudly instead of sending empty strings.
3. Follow critical extractions with a **Response Assertion** verifying the variable is not \`NOT_FOUND\` when the next request depends on it.
4. Keep extractors scoped directly under the producing sampler, never globally at Thread Group scope.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="extractor-matrix.md"\` for performance comparisons and anti-backtracking rules.

## Guardrails
- Avoid \`(.*)\` or nested quantifiers like \`(a+)+\` in regex extractors; they cause catastrophic CPU backtracking under load.
`,
    references: [
      {
        path: "references/extractor-matrix.md",
        filename: "extractor-matrix.md",
        content: `# Extractor Selection Matrix

| Payload Type | Preferred Extractor | Fallback |
| :--- | :--- | :--- |
| JSON API | JSON Extractor / JMESPath | Boundary Extractor |
| HTML / Form CSRF | CSS Selector / Boundary Extractor | Regex (anchored) |
| Plain Text / Headers | Boundary Extractor | Regex |
| XML / SOAP | XPath2 Extractor | Boundary Extractor |

## Safe Regex Tips
- Use negated character classes: \`"token":"([^"]+)"\` instead of \`"token":"(.*?)"\`.
- Always specify \`Match No. = 1\` (or \`0\` for random, \`-1\` for all).
- Set \`Compute concatenation var\` only when needed.
`,
      },
    ],
  },
  {
    slug: "response-and-sla-assertions",
    title: "Response & SLA Assertions",
    category: "Correlation & Assertions",
    status: "importable",
    description:
      "Add lightweight Response, JSON, Duration, and Size assertions while avoiding expensive XML/regex checks under load.",
    elements: ["Response Assertion", "JSON Assertion", "Duration Assertion", "Size Assertion"],
    skillMd: `---
name: response-and-sla-assertions
description: Add lightweight Response, JSON, Duration, and Size assertions while avoiding expensive XML/regex checks under load.
---

# Response & SLA Assertions

Use this skill when adding functional correctness checks and SLA assertions to JMeter samplers.

## Workflow
1. Assert HTTP response codes explicitly (for example, \`200\`, \`201\`) with **Response Assertion** (\`Response Code\`, \`Equals\`).
2. Pair status checks with **one lightweight body check** (substring match or targeted **JSON Assertion**) to catch HTTP 200 soft-error payloads.
3. Prefer **Substring** or **Equals** over **Matches** (regex) in Response Assertions for high-throughput endpoints.
4. Use **Duration Assertion** sparingly for hard timeout/SLA failure gates; prefer percentile analysis in the HTML report for p95/p99 SLO evaluation.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="assertion-cost.md"\` for CPU cost notes.

## Guardrails
- Never fail a load test solely because a single sample exceeded p95: Duration Assertion is per-sample, not a percentile.
- Avoid asserting full multi-kilobyte response bodies.
`,
    references: [
      {
        path: "references/assertion-cost.md",
        filename: "assertion-cost.md",
        content: `# Assertion Cost Under High Load

| Assertion | CPU Cost | Best Use |
| :--- | :--- | :--- |
| Response Code Equals | Very low | Every sampler |
| Body Substring Contains | Low | Catching soft errors |
| Size Assertion | Very low | Catching empty or truncated payloads |
| JSON Assertion | Low-Moderate | Key API contract checks |
| Heavy Regex / XPath / Schema | High | Smoke tests or low-RPS checks |

## Tip
Keep assertion failure messages concise and never embed secrets in expected patterns because they can appear in JTL output.
`,
      },
    ],
  },
  {
    slug: "transaction-controller-and-naming",
    title: "Transaction Controller & Naming",
    category: "Correlation & Assertions",
    status: "importable",
    description:
      "Group multi-step user actions with Transaction Controller and consistent naming to prevent metric cardinality explosion.",
    elements: ["Transaction Controller", "Simple Controller"],
    skillMd: `---
name: transaction-controller-and-naming
description: Group multi-step user actions with Transaction Controller and consistent naming to prevent metric cardinality explosion.
---

# Transaction Controller & Naming Hygiene

Use this skill when structuring user journeys so JMeter HTML reports and APM dashboards stay clean and readable.

## Workflow
1. Wrap each logical user action (for example, Login, Search, Checkout) in a **Transaction Controller**.
2. Use a consistent prefix convention such as \`TX01_Login\`, \`TX02_SearchCatalog\`, \`TX03_Checkout\`.
3. Choose **Generate parent sample** intentionally:
   - \`true\`: aggregates child requests into a single transaction line item (cleaner executive reports, fewer rows).
   - \`false\`: emits both child samples and a parent summary row (useful during debugging; do not double-count throughput).
4. Keep **Include duration of timer and pre-post processors in generated sample** unchecked (\`false\`) unless explicitly measuring think time inside end-to-end duration.
5. Keep sampler labels strictly bounded and static (for example, \`GET /api/orders/{id}\`).

## Guardrails
- Never put \`\${__UUID()}\`, timestamps, or user IDs inside sampler or Transaction Controller names.
- Use **Simple Controller** (not Transaction Controller) for purely organizational grouping.
`,
    references: [],
  },
  {
    slug: "load-profile-design",
    title: "Load Profile Design",
    category: "Timers & Workload",
    status: "builtin",
    description:
      "Design realistic JMeter load, stress, spike, and soak test profiles with proper ramp-up, pacing, think time, timeouts, assertions, and non-GUI readiness.",
    elements: ["Thread Group", "HTTP Request Defaults", "Uniform Random Timer"],
    skillMd: `---
name: load-profile-design
description: Design realistic JMeter load, stress, spike, and soak test profiles with proper ramp-up, pacing, think time, timeouts, assertions, and non-GUI readiness.
---

# Load Profile Design in JMeter

Use this skill when creating or reviewing Thread Groups, load profiles, timers, timeouts, and production-like workload models.

## Workflow
1. Inspect the plan with \`get_tree_state\` and read existing Thread Groups and HTTP Request Defaults.
2. Confirm the test type and target parameters (users or RPS, duration, ramp-up, think time, SLAs) with the user via \`ask_user\` if not specified.
3. Configure Thread Group scheduling explicitly:
   - Set \`num_threads\` and \`ramp_time\` explicitly (\`ramp_time = 0\` only when simultaneous thread start / spike behavior is requested).
   - Enable the scheduler (\`scheduler = true\`) with explicit \`duration\` and \`loops = -1\` for time-boxed runs.
4. Model realistic pacing and think time:
   - Add Uniform Random Timer or Gaussian Random Timer between user actions (avoid hammering endpoints in a tight loop unless running a saturation benchmark).
   - If targeting throughput (RPS), prefer a pacing timer or Constant Throughput Timer / throughput shaping approach over cranking threads blindly.
5. Enforce HTTP timeouts and assertions:
   - Set connect and response timeouts in HTTP Request Defaults (e.g., connect 5000 ms, response 30000 ms unless user specifies otherwise).
   - Add Response Assertions for status code and at least one meaningful body check so soft failures (HTTP 200 error pages) are caught.
6. Non-GUI readiness checklist:
   - Disable or remove heavy GUI listeners (View Results Tree, View Results in Table, Graph Results) before load runs.
   - Externalize host, port, threads, ramp-up, and duration via \`\${__P(prop,default)}\`.
7. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="profiles.md"\` for concrete profile presets (smoke, load, stress, spike, soak).
8. Re-read modified Thread Groups and Defaults with \`get_element_config\`.
`,
    references: [
      {
        path: "references/profiles.md",
        filename: "profiles.md",
        content: `# JMeter Load Profile Presets

Treat these as starting points only; always confirm actual production targets with the user.

| Profile | Threads / Load | Ramp-up | Duration | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Smoke** | 1-5 users | 5-10 s | 1-2 min | Verify functional correctness, assertions, and correlation before scaling |
| **Baseline / Load** | 100% expected peak | 10-20% of duration | 15-60 min | Validate SLAs (p95/p99, error rate, throughput) under steady peak traffic |
| **Stress** | Stepped to 150-300% peak | Staged steps (2-5 min each) | 20-45 min | Find breaking point, bottleneck resource, and failure mode |
| **Spike** | Baseline + sudden burst (3-5x) | 0-10 s burst ramp | 5-15 min | Check autoscaling, circuit breakers, connection pools, and recovery |
| **Soak / Endurance** | 60-80% peak | 5-10 min | 2-8+ hours | Catch memory leaks, pool exhaustion, disk fill, and token expiry bugs |

## Little's Law Quick Check
\`RPS = Active Users / (Avg Response Time + Think Time)\`

Example: 100 users, 0.5 s avg response time, 4.5 s think time -> ~20 RPS.

## Property Template
- \`threads\`: \`\${__P(threads,10)}\`
- \`rampup\`: \`\${__P(rampup,60)}\`
- \`duration\`: \`\${__P(duration,600)}\`
- \`connectTimeout\`: \`\${__P(connectTimeout,5000)}\`
- \`responseTimeout\`: \`\${__P(responseTimeout,30000)}\`

Always use \`jmeter -n -t plan.jmx -l results.jtl -e -o report\` for real load runs.
`,
      },
    ],
  },
  {
    slug: "timers-and-throughput-shaping",
    title: "Timers & Throughput Shaping",
    category: "Timers & Workload",
    status: "importable",
    description:
      "Apply Constant Throughput Timer, Precise Throughput Timer, and random think-time timers without scoping bugs.",
    elements: [
      "Constant Throughput Timer",
      "Precise Throughput Timer",
      "Uniform Random Timer",
    ],
    skillMd: `---
name: timers-and-throughput-shaping
description: Apply Constant Throughput Timer, Precise Throughput Timer, and random think-time timers without scoping bugs.
---

# Timers & Throughput Shaping

Use this skill when adding think time or hitting a target requests-per-second (RPS) rate in JMeter.

## Workflow
1. Remember JMeter's timer rule: timers execute **before** every sampler in their scope, not after.
2. To apply think time between steps, attach the timer **as a child of the next sampler** (or use a **Flow Control Action** sampler with a child timer).
3. For steady arrival-rate (open workload) tests, prefer **Precise Throughput Timer** (Poisson arrivals) over **Constant Throughput Timer** (bursty per-minute pacing).
4. Remember **Constant Throughput Timer** takes **samples per minute** (\`RPS * 60\`), not RPS.
5. Verify you have enough threads: \`threads >= target_RPS * max_response_time_seconds * 1.2\`.
6. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="timer-scoping.md"\` for scoping examples and Flow Control Action patterns.

## Guardrails
- Never drop a timer directly at Test Plan root unless you intend to pause before every sampler (including login and setup).
`,
    references: [
      {
        path: "references/timer-scoping.md",
        filename: "timer-scoping.md",
        content: `# Timer Scoping Cheatsheet

## Common Bug
Placing a 3000 ms Uniform Random Timer directly under a Thread Group with 5 samplers inserts 15 seconds of hidden pause per loop (even before auth/setup requests).

## Clean Fix
- Use a **Flow Control Action** (Action: \`Pause\`, Duration: \`0\`) and nest the **Uniform Random Timer** underneath it where user think time belongs.
- For RPS targeting: set **Constant Throughput Timer** to \`targetRps * 60\` and choose \`all active threads in current thread group\` when sharing load across threads.
`,
      },
    ],
  },
  {
    slug: "oauth2-token-refresh",
    title: "OAuth2 Token Refresh",
    category: "Auth & Scripting",
    status: "builtin",
    description:
      "Configure OAuth2 client-credentials or refresh-token acquisition, expiry guards, and Bearer Authorization headers in JMeter test plans.",
    elements: [
      "setUp Thread Group",
      "HTTP Request",
      "JSON Extractor",
      "JSR223 PreProcessor",
    ],
    skillMd: `---
name: oauth2-token-refresh
description: Configure OAuth2 client-credentials or refresh-token acquisition, expiry guards, and Bearer Authorization headers in JMeter test plans.
---

# OAuth2 Token Refresh in JMeter

Use this skill when building or fixing a test plan that authenticates against an OAuth2/OIDC token endpoint.

## Workflow
1. Inspect the existing plan with \`get_tree_state\` before adding elements.
2. Keep token endpoint host, client ID, client secret, scope, and grant type in User Defined Variables or properties (\`\${__P(...)}\`). Never hardcode secrets.
3. Prefer a dedicated token acquisition step:
   - Place a \`POST\` HTTP Request to the token endpoint (or a \`setUp Thread Group\` for shared client-credentials tokens, or per-thread expiry guard for virtual-user tokens).
   - Set \`Content-Type: application/x-www-form-urlencoded\` and pass form parameters (\`grant_type\`, \`client_id\`, \`client_secret\`, and optional \`scope\`). When using \`grant_type=refresh_token\`, first obtain the existing refresh token and include \`refresh_token\`.
   - Add a Response Assertion checking HTTP \`200\` and that the body contains \`access_token\`.
   - Add a JSON Extractor for \`$.access_token\` (e.g., \`access_token\`) and \`$.expires_in\` (e.g., \`expires_in\`).
4. Apply the token via an HTTP Header Manager with \`Authorization: Bearer \${access_token}\` scoped to the authenticated samplers (not the token endpoint itself).
5. When tests run longer than token lifetime, guard refresh with a JSR223 PreProcessor or If Controller that checks expiry minus a safety skew (30-60 seconds).
6. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="groovy-refresh.md"\` for tested Groovy snippets covering expiry tracking and shared-token synchronization.
7. Verify added elements and properties with \`get_tree_state\` and \`get_element_config\`.

## Guardrails
- Ask the user for the token URL, grant type, and variable names before inventing them.
- Avoid putting an \`Authorization\` header on the token request itself unless the provider explicitly requires HTTP Basic client auth.
- Avoid sharing a single \`access_token\` across threads via \`vars\`; \`vars\` is thread-local. Use \`props\` only for truly shared client-credentials tokens and synchronize refresh.
`,
    references: [
      {
        path: "references/groovy-refresh.md",
        filename: "groovy-refresh.md",
        content: `# OAuth2 Groovy Reference Snippets

Use compiled Groovy (\`cacheKey = true\`) and never interpolate \`\${var}\` inside the script body.

## 1. Record Token Expiry (JSR223 PostProcessor on token request)

\`\`\`groovy
def rawExpires = vars.get('expires_in')
long ttlSeconds = 300L
if (rawExpires != null && rawExpires.isLong()) {
    ttlSeconds = rawExpires.toLong()
}
// Refresh 60s before expiry (minimum 10s skew for very short TTLs)
long skewSeconds = Math.min(60L, Math.max(10L, (long) (ttlSeconds / 5)))
long refreshAtMs = System.currentTimeMillis() + Math.max(0L, (ttlSeconds - skewSeconds) * 1000L)
vars.put('token_refresh_at_ms', String.valueOf(refreshAtMs))
\`\`\`

## 2. Check Whether Refresh Is Needed (If Controller / JSR223 Sampler)

If Controller expression (Groovy):

\`\`\`groovy
\${__groovy(def t = vars.get('access_token'); def exp = vars.get('token_refresh_at_ms'); t == null || t.isEmpty() || exp == null || System.currentTimeMillis() >= exp.toLong())}
\`\`\`

## 3. Share Client-Credentials Token Across Threads (JSR223 PostProcessor)

\`\`\`groovy
def token = vars.get('access_token')
if (token != null && !token.isEmpty()) {
    props.put('shared_access_token', token)
    def exp = vars.get('token_refresh_at_ms')
    if (exp != null) {
        props.put('shared_token_refresh_at_ms', exp)
    }
}
\`\`\`

Read into a thread's Header Manager with \`\${__P(shared_access_token,)}\` or copy into \`vars\` when entering an iteration.

## 4. Synchronized Refresh Guard Note

If many threads expire simultaneously, add a brief random jitter (5-15 s) to the skew per thread or refresh on a dedicated timer/setUp+background thread to avoid a thundering herd on the IdP.
`,
      },
    ],
  },
  {
    slug: "groovy-jsr223-best-practices",
    title: "Groovy JSR223 Best Practices",
    category: "Auth & Scripting",
    status: "builtin",
    description:
      "Write fast, thread-safe Groovy JSR223 samplers, preprocessors, postprocessors, and assertions in JMeter without script-cache busting or memory leaks.",
    elements: [
      "JSR223 Sampler",
      "JSR223 PreProcessor",
      "JSR223 PostProcessor",
      "JSR223 Assertion",
    ],
    skillMd: `---
name: groovy-jsr223-best-practices
description: Write fast, thread-safe Groovy JSR223 samplers, preprocessors, postprocessors, and assertions in JMeter without script-cache busting or memory leaks.
---

# Groovy JSR223 Best Practices in JMeter

Use this skill whenever adding, reviewing, or refactoring JSR223 elements in a JMeter test plan.

## Core Rules
1. Always set \`scriptLanguage\` to \`groovy\` (avoid BeanShell or Nashorn/JavaScript for load tests).
2. Always enable script compilation caching (\`cacheKey = true\`) so Groovy compiles once instead of per request.
3. Never embed \`\${var}\` or \`\${__function()}\` inside the JSR223 script body:
   - Inline interpolation changes the script text on every user/iteration, which **defeats compilation caching** and causes Metaspace leaks/GC pauses.
   - Instead, read values dynamically using \`vars.get('varName')\` and \`props.get('propName')\`, or pass static expressions via the **Parameters** field (\`Parameters\` / \`args[]\`).
4. Keep scripts lightweight and thread-safe:
   - Do not create heavy objects (\`ObjectMapper\`, \`Pattern\`, \`SimpleDateFormat\`) inside hot loops when a static/compiled helper or \`ThreadLocal\` can be reused.
   - Use \`java.time\` (\`Instant\`, \`DateTimeFormatter\`) instead of \`SimpleDateFormat\` (not thread-safe).
   - Guard null values from \`vars.get(...)\` and \`prev.getResponseDataAsString()\`.
5. Log sparingly under load:
   - Prefer \`log.debug(...)\` for per-request diagnostics and \`log.error(...)\` for unexpected failures.
   - Never log credentials, bearer tokens, or full PII payloads.
6. Set sampler results cleanly in JSR223 Samplers:
   - Set \`SampleResult.setSuccessful(false)\` and \`SampleResult.setResponseMessage(...)\` on failure rather than swallowing exceptions silently.
7. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="snippets.md"\` for reusable Groovy templates (JSON parsing, assertion checks, safe variable handling).
`,
    references: [
      {
        path: "references/snippets.md",
        filename: "snippets.md",
        content: `# Groovy JSR223 Reference Snippets

All snippets assume \`scriptLanguage = groovy\` and \`cacheKey = true\`.

## 1. Parse JSON Response Safely (JSR223 PostProcessor)

\`\`\`groovy
import groovy.json.JsonSlurper

def body = prev.getResponseDataAsString()
if (!body) {
    log.warn('Empty response for sampler: {}', prev.getSampleLabel())
    return
}
def parsed = new JsonSlurper().parseText(body)
def id = parsed?.data?.id
if (id != null) {
    vars.put('item_id', id.toString())
}
\`\`\`

## 2. Custom Response Assertion (JSR223 Assertion)

\`\`\`groovy
import groovy.json.JsonSlurper

def code = prev.getResponseCode()
if (code != '200') {
    AssertionResult.setFailure(true)
    AssertionResult.setFailureMessage("Expected HTTP 200 but got \${code}")
    return
}
def json = new JsonSlurper().parseText(prev.getResponseDataAsString())
if (!json?.status || json.status != 'ok') {
    AssertionResult.setFailure(true)
    AssertionResult.setFailureMessage("Unexpected status field: \${json?.status}")
}
\`\`\`

## 3. Generate UTC Timestamp (JSR223 PreProcessor)

\`\`\`groovy
import java.time.Instant

vars.put('request_ts', Instant.now().toString())
\`\`\`

## 4. Avoid Script Cache Busting

Bad (compiles a new class per unique value):
\`\`\`groovy
def user = "\${username}" // DO NOT DO THIS
\`\`\`

Good (cached compilation):
\`\`\`groovy
def user = vars.get('username')
\`\`\`
`,
      },
    ],
  },
  {
    slug: "jwt-hmac-request-signing",
    title: "JWT & HMAC Request Signing",
    category: "Auth & Scripting",
    status: "importable",
    description:
      "Implement HMAC-SHA256 and JWT signing in a JSR223 PreProcessor with canonical headers, nonce, and cached Groovy scripts.",
    elements: ["JSR223 PreProcessor", "HTTP Header Manager"],
    skillMd: `---
name: jwt-hmac-request-signing
description: Implement HMAC-SHA256 and JWT signing in a JSR223 PreProcessor with canonical headers, nonce, and cached Groovy scripts.
---

# JWT & HMAC Request Signing in JMeter

Use this skill when signing outbound API requests using HMAC-SHA256, API signature headers, or short-lived JWTs.

## Workflow
1. Store signing secrets in \`\${__P(apiSecret)}\` or environment variables; never commit keys into \`.jmx\` scripts.
2. Compute the signature in a **JSR223 PreProcessor** with \`scriptLanguage = groovy\` and \`cacheKey = true\`.
3. Read method, path, body, timestamp, and nonce dynamically using \`vars.get(...)\` and \`sampler\` APIs (never inline \`\${var}\`).
4. Write the generated signature, timestamp, and nonce to \`vars\` and reference them from a scoped **HTTP Header Manager**.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="hmac-groovy.md"\` for a cache-safe HMAC-SHA256 Groovy template.

## Guardrails
- Never log raw HMAC keys, JWT private keys, or signed Authorization headers at INFO level.
- Ensure system clocks on load generators are NTP-synced to avoid replay-window rejections.
`,
    references: [
      {
        path: "references/hmac-groovy.md",
        filename: "hmac-groovy.md",
        content: `# Cache-Safe HMAC-SHA256 Groovy Template

\`\`\`groovy
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import java.nio.charset.StandardCharsets
import java.time.Instant
import java.util.Base64

def secret = props.get('apiSecret') ?: ''
if (!secret) {
    throw new IllegalStateException('Missing apiSecret property (-JapiSecret=...)')
}

def ts = Instant.now().epochSecond.toString()
def payload = ts + '.' + (vars.get('requestBody') ?: '')

def mac = Mac.getInstance('HmacSHA256')
mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), 'HmacSHA256'))
def sig = Base64.encoder.encodeToString(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)))

vars.put('req_timestamp', ts)
vars.put('req_signature', sig)
\`\`\`

Reference \`\${req_timestamp}\` and \`\${req_signature}\` in your scoped **HTTP Header Manager**.
`,
      },
    ],
  },
  {
    slug: "non-gui-cli-and-html-reporting",
    title: "Non-GUI CLI & HTML Reporting",
    category: "CLI, CI/CD & Triage",
    status: "importable",
    description:
      "Run JMeter headlessly with -n -t -l -e -o, tune JVM heap/GC flags, disable GUI listeners, and generate HTML dashboards.",
    elements: ["CLI Flags", "HTML Dashboard", "JVM Heap"],
    skillMd: `---
name: non-gui-cli-and-html-reporting
description: Run JMeter headlessly with -n -t -l -e -o, tune JVM heap/GC flags, disable GUI listeners, and generate HTML dashboards.
---

# Non-GUI CLI & HTML Reporting

Use this skill when preparing a test plan for headless CLI execution, CI/CD pipelines, or HTML dashboard generation.

## Workflow
1. Disable or remove all GUI listeners (\`View Results Tree\`, \`View Results in Table\`, \`Graph Results\`, \`Summary Report\`) before load execution.
2. Invoke JMeter in non-GUI mode writing CSV JTL results and an HTML report:
   \`jmeter -n -t plan.jmx -l results.jtl -e -o report/\`
3. Ensure \`results.jtl\` does not exist and \`report/\` is empty before running (or pass \`-f\` when overwrite is desired).
4. Set JVM heap via \`HEAP="-Xms2g -Xmx2g"\` (keeping 25-30% headroom for OS and kernel buffers; avoid oversized heaps that cause long GC pauses).
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="cli-flags.md"\` for CI flags, exit-code gates, and report tuning.

## Guardrails
- Never execute real load tests from the JMeter GUI.
- Keep \`jmeter.save.saveservice.response_data=false\` during load runs to protect generator disk I/O.
`,
    references: [
      {
        path: "references/cli-flags.md",
        filename: "cli-flags.md",
        content: `# Essential Non-GUI Flags

\`\`\`bash
HEAP="-Xms2g -Xmx2g" jmeter -n \\
  -t test-plan.jmx \\
  -q env.properties \\
  -Jload.threads=100 \\
  -l artifacts/results.jtl \\
  -j artifacts/jmeter.log \\
  -e -o artifacts/html-report
\`\`\`

## Re-generating Report Only
\`\`\`bash
jmeter -g artifacts/results.jtl -o artifacts/html-report
\`\`\`

## Useful Dashboard Properties
- \`jmeter.reportgenerator.overall_granularity=60000\` (bucket size in ms)
- \`jmeter.reportgenerator.apdex_satisfied_threshold=500\`
- \`jmeter.reportgenerator.apdex_tolerated_threshold=1500\`
`,
      },
    ],
  },
  {
    slug: "jtl-triage-and-bottleneck-analysis",
    title: "JTL Triage & Bottleneck Analysis",
    category: "CLI, CI/CD & Triage",
    status: "importable",
    description:
      "Diagnose JTL CSV and jmeter.log files: connect vs latency vs elapsed time, error bursts, and generator saturation vs SUT bottlenecks.",
    elements: ["JTL CSV", "jmeter.log", "HTML Report"],
    skillMd: `---
name: jtl-triage-and-bottleneck-analysis
description: "Diagnose JTL CSV and jmeter.log files: connect vs latency vs elapsed time, error bursts, and generator saturation vs SUT bottlenecks."
---

# JTL Triage & Bottleneck Analysis

Use this skill when analyzing failed, slow, or noisy JMeter test results from CSV JTL files and \`jmeter.log\`.

## Workflow
1. Check **load generator health first** (CPU < 80%, memory/GC pauses, ephemeral ports, NIC saturation) before blaming the system under test.
2. Compare the three timing columns in the JTL:
   - \`Connect\`: TCP + TLS handshake time (spikes indicate LB/DNS/SYN backlog or disabled keep-alive).
   - \`Latency\`: time to first byte / TTFB (server processing + queuing).
   - \`elapsed - Latency\`: payload transfer time (bandwidth or huge payloads).
3. Group errors by \`responseCode\`, \`responseMessage\`, \`label\`, and time bucket to distinguish ramp-up cold-starts from sustained saturation.
4. Inspect \`jmeter.log\` for \`OutOfMemoryError\`, \`BindException\`, \`SSLHandshakeException\`, or Groovy cache misses.
5. Call \`read_skill_file\` for this skill (using the active skill name listed below) with \`path="jtl-columns.md"\` for quick diagnostic patterns.

## Guardrails
- Always separate infrastructure errors (\`Non HTTP response code\`) from application HTTP \`4xx\`/\`5xx\` responses.
- Never report averages alone; always lead with p50, p95, p99, throughput, and error rate.
`,
    references: [
      {
        path: "references/jtl-columns.md",
        filename: "jtl-columns.md",
        content: `# Key JTL CSV Columns

| Column | Meaning | Diagnostic Signal |
| :--- | :--- | :--- |
| \`timeStamp\` | Epoch ms start | Correlate error bursts with deploys or autoscaling |
| \`elapsed\` | Total request ms | End-to-end SLA metric |
| \`Latency\` | TTFB ms | Backend compute, DB wait, queuing |
| \`Connect\` | TCP + TLS ms | Keep-alive issues, socket exhaustion, LB saturation |
| \`responseCode\` | HTTP or error code | Separate \`5xx\` from \`Non HTTP response code\` |
| \`allThreads\` | Active virtual users | Confirm concurrency reached target |

## Quick Shell Triage
\`\`\`bash
# Top response codes in JTL CSV (column 4)
awk -F, 'NR>1 {c[$4]++} END {for (k in c) print c[k], k}' results.jtl | sort -rn | head -n 10
\`\`\`
`,
      },
    ],
  },
];

export function getSkillBySlug(slug: string): SkillEntry | undefined {
  return skills.find((skill) => skill.slug === slug);
}

export function getSkillsByCategory(category: SkillCategory): SkillEntry[] {
  return skills.filter((skill) => skill.category === category);
}
