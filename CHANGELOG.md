# Changelog

## 0.1.0 (2026-12-10)

- First release: a forwarding client for the hosted com.imergea/ma-advisory MCP server (v0.7.1). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `imergea_get_capabilities`, `imergea_business_valuation`, `imergea_list_advisory_services`, `imergea_recommend_advisory_service`, `imergea_get_advisory_booking_link`, `imergea_partner_application`, `imergea_refer_deal`, `imergea_assess_transaction_readiness` — the kept captured surface, 8 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `dealready error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
