# dealready

M&A advisory toolkit: six-method business valuation, readiness scoring, services, booking links. dealready is a local forwarding client for the hosted MCP service at imergea.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back. The booking-link tool returns the vendor's own booking page link for a paid package; no booking or payment is made through this tool.

## The tools

- **`imergea_get_capabilities`** — Returns the 8 public read-only IMERGEA MCP tools, supported languages, and the explicit FREE indicative valuation versus PAID advisory journey with secure human handoff.
- **`imergea_business_valuation`** — Estimate an SME or mid-market company value using the IMERGEA six-method valuation methodology: EBITDA multiple, revenue multiple, DCF, asset-based NAV, public-market comparables discounted for private-company status, and liquidation floor. Required: `industry`, `geography`, `revenue`, `ebitda`.
- **`imergea_list_advisory_services`** — List the FREE indicative valuation entry point and four PAID fixed-scope IMERGEA advisory packages with authoritative prices, translated names, deliverables, limitations and localized links.
- **`imergea_recommend_advisory_service`** — Route a user either to the FREE indicative valuation tool or to the right PAID package for professional valuation review, buyer/investor longlist, teaser and Information Memorandum, or full deal preparation. Required: `required_outcome`.
- **`imergea_get_advisory_booking_link`** — Return the localized, preselected secure human-handoff URL for a PAID valuation review, buyer/investor longlist, teaser and Information Memorandum, or full deal preparation package. Required: `service`.
- **`imergea_partner_application`** — Help an independent consultant, advisor or transaction professional assess fit with the IMERGEA partner network and prepare a concise application. Required: `profile_summary`, `mandate_types`, `contribution_blocks`.
- **`imergea_refer_deal`** — Help an authorised introducer prepare a concise M&A, capital raising or debt opportunity referral to IMERGEA. Required: `opportunity_summary`, `mandate_type`.
- **`imergea_assess_transaction_readiness`** — Assess how ready an SME or mid-market company is for buyer or investor scrutiny using the IMERGEA 7-dimension Sell-Ready / SME Friction Map. Required: `governance`, `financials`, `contracts`, `management`, `operations`, `legal`, `strategy`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/dealready mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "dealready": {
      "command": "npx",
      "args": ["-y", "@reneturcios/dealready", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/dealready
docker run --rm ghcr.io/cloudcorprecords/dealready imergea_get_capabilities '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
dealready imergea_get_capabilities '{}'
dealready imergea_business_valuation '{"industry":"technology","geography":"africa","revenue":1,"ebitda":1}'
dealready --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://imergea.com/mcp/`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so dealready sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `dealready error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 8 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
