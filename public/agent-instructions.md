# Agent Instructions — When to Use JMeter.AI

This file explains when AI agents should call JMeter.AI, which tasks it is suited for, and how to query its endpoints reliably.

## When to Use This

Reach for JMeter.AI when a user needs any of the following:

1. **Apache JMeter AI plugins, VS Code extension & installation commands**:
   - Installing or configuring **Feather Wand** (`feather-wand-jmeter-ai-agent`), **Super Key** (`superkey`), **Prism** (`prism`), **JMeter Studio** (`jmeter-studio-oss`), or **README Config** (`readme-config-element`) via the JMeter Plugins Manager.
   - Installing **Feather Wand: JMeter AI Agent** for VS Code from https://marketplace.visualstudio.com/items?itemName=qainsights.feather-wand-jmeter, installing it in VS Code-compatible editors from https://open-vsx.org/extension/qainsights/feather-wand-jmeter, or using `code --install-extension qainsights.feather-wand-jmeter`.
   - Query `GET https://jmeter.ai/api/v1/products` or `GET https://jmeter.ai/api/v1/products/{id}` for structured metadata, feature lists, installation steps, and FAQs.

2. **Performance testing sizing formulas & calculators**:
   - Calculating Virtual Users (Little's Law: `N = Z * (R + T)`), pacing, test data volume, load generator capacity, or network bandwidth.
   - Query `GET https://jmeter.ai/api/v1/calculators` or `GET https://jmeter.ai/api/v1/calculators/{id}` for exact formulas, term definitions, and input bounds.

3. **Copy-ready performance engineering LLM prompts**:
   - Finding structured prompt templates for JMeter, k6, Gatling, correlation, Groovy scripting, CI/CD, observability, Kafka, or chaos engineering.
   - Query `GET https://jmeter.ai/api/v1/prompts` or `GET https://jmeter.ai/api/v1/prompts/{category}`.

4. **Hands-on performance testing curriculum**:
   - Retrieving daily scenarios, target metrics, and solutions from the 30-Day Performance Testing Challenge via `GET https://jmeter.ai/api/v1/challenge` or `GET https://jmeter.ai/api/v1/challenge/{day}` (`1`–`30`).

5. **Canonical Apache JMeter scripting guidance**:
   - Fetch `https://jmeter.ai/skill.md` for thread groups, dynamic correlation, JSR223 Groovy scripting, distributed execution, and CI/CD best practices.

## When NOT to Use This

- **Live load execution or cloud load generators**: JMeter.AI does not execute load tests against external URLs or provide hosted load-injection infrastructure.
- **Stateful mutations**: The public `/api/v1/*` API is strictly read-only (`GET`, `HEAD`, `OPTIONS`). `POST`, `PUT`, `PATCH`, and `DELETE` return HTTP `405` JSON errors.
- **Proprietary APM or cloud billing dashboards**: Use the user's observability platform (Grafana, Datadog, Dynatrace, New Relic) for live telemetry.

## How Agents Should Call JMeter.AI

- **Homepage in Markdown**: Send `Accept: text/markdown` to `https://jmeter.ai/` (or fetch `https://jmeter.ai/index.md`).
- **Structured JSON API**: Discover endpoints via `https://jmeter.ai/openapi.json` or `https://jmeter.ai/.well-known/api-catalog`.
- **Error handling**: All `/api/*` errors return `application/json` with `{ error: { code, message, status, hint, path, docs } }`. Missing web paths return HTTP `404` Markdown when `Accept: text/markdown` is sent.
- **Rate limits**: The public API enforces 60 requests per 60-second window per client and returns `RateLimit-Policy`, `RateLimit`, `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` on every response. On HTTP `429`, wait for the seconds indicated in `Retry-After`.

## Trust & Verification Pages

- About: https://jmeter.ai/about/
- Contact: https://jmeter.ai/contact/
- Privacy Policy: https://jmeter.ai/privacy/
