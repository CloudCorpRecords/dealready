/**
 * dealready core: a forwarding client for the hosted
 * MCP server at https://imergea.com/mcp/.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://imergea.com/mcp/
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `dealready error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://imergea.com/mcp/";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/dealready.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "imergea_get_capabilities",
    "title": "IMERGEA MCP Capabilities",
    "description": "Returns the 8 public read-only IMERGEA MCP tools, supported languages, and the explicit FREE indicative valuation versus PAID advisory journey with secure human handoff.",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_business_valuation",
    "title": "IMERGEA Business Valuation",
    "description": "Estimate an SME or mid-market company value using the IMERGEA six-method valuation methodology: EBITDA multiple, revenue multiple, DCF, asset-based NAV, public-market comparables discounted for private-company status, and liquidation floor. The headline estimated_value_range is Equity Value: it derives an Enterprise Value corridor from positive EBITDA, revenue and FCFF DCF results, then subtracts net debt. NAV, comparables and the liquidation floor are reported separately. Also returns an aggregated listed-peer KPI benchmark when real sector data is available for the selected sector and region. Monetary inputs are full currency units by default; set amount_unit to millions to use values such as 5 for 5 million. If you supply total_assets, it is used as provided; the six asset lines are then used only for the liquidation floor.",
    "inputSchema": {
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results: English, French, Spanish or Portuguese."
        },
        "currency": {
          "type": "string",
          "pattern": "^[A-Za-z]{3}$",
          "default": "EUR",
          "description": "ISO-style three-letter currency label. No FX conversion is performed."
        },
        "amount_unit": {
          "type": "string",
          "enum": [
            "units",
            "millions"
          ],
          "default": "units",
          "description": "The amount unit argument for imergea_business_valuation. Type: string. One of: units, millions. Default: units."
        },
        "industry": {
          "type": "string",
          "enum": [
            "technology",
            "manufacturing",
            "healthcare",
            "retail",
            "finance",
            "energy",
            "real_estate",
            "hospitality",
            "media",
            "telecom",
            "agriculture",
            "education",
            "transportation",
            "construction",
            "professional",
            "other"
          ],
          "description": "The industry argument for imergea_business_valuation. Type: string. One of: technology, manufacturing, healthcare, retail, finance, energy, real_estate, hospitality, media, telecom, agriculture, education, transportation, construction, professional, other."
        },
        "geography": {
          "type": "string",
          "enum": [
            "africa",
            "middle_east",
            "asia",
            "japan",
            "europe",
            "north_america"
          ],
          "description": "The geography argument for imergea_business_valuation. Type: string. One of: africa, middle_east, asia, japan, europe, north_america."
        },
        "revenue": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The revenue argument for imergea_business_valuation. Type: number."
        },
        "ebitda": {
          "type": "number",
          "minimum": -10000000000000,
          "maximum": 10000000000000,
          "description": "The ebitda argument for imergea_business_valuation. Type: number."
        },
        "net_income": {
          "type": "number",
          "minimum": -10000000000000,
          "maximum": 10000000000000,
          "description": "The net income argument for imergea_business_valuation. Type: number."
        },
        "total_liabilities": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The total liabilities argument for imergea_business_valuation. Type: number."
        },
        "financial_debt": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "Interest-bearing financial debt, distinct from total accounting liabilities."
        },
        "free_cash_flow": {
          "type": "number",
          "minimum": -10000000000000,
          "maximum": 10000000000000,
          "description": "The free cash flow argument for imergea_business_valuation. Type: number."
        },
        "gross_margin_pct": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "The gross margin pct argument for imergea_business_valuation. Type: number."
        },
        "employees": {
          "type": "integer",
          "minimum": 0,
          "maximum": 10000000,
          "description": "The employees argument for imergea_business_valuation. Type: integer."
        },
        "total_assets": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The total assets argument for imergea_business_valuation. Type: number."
        },
        "historical_growth_pct": {
          "type": "number",
          "minimum": -100,
          "maximum": 1000,
          "description": "The historical growth pct argument for imergea_business_valuation. Type: number."
        },
        "expected_growth_pct": {
          "type": "number",
          "minimum": -100,
          "maximum": 1000,
          "description": "The expected growth pct argument for imergea_business_valuation. Type: number."
        },
        "terminal_growth_pct": {
          "type": "number",
          "minimum": -10,
          "maximum": 10,
          "description": "The terminal growth pct argument for imergea_business_valuation. Type: number."
        },
        "customer_retention_pct": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "The customer retention pct argument for imergea_business_valuation. Type: number."
        },
        "intellectual_property": {
          "type": "string",
          "enum": [
            "none",
            "minimal",
            "moderate",
            "substantial",
            "extensive"
          ],
          "default": "none",
          "description": "The intellectual property argument for imergea_business_valuation. Type: string. One of: none, minimal, moderate, substantial, extensive. Default: none."
        },
        "cash_equivalents": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The cash equivalents argument for imergea_business_valuation. Type: number."
        },
        "accounts_receivable": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The accounts receivable argument for imergea_business_valuation. Type: number."
        },
        "inventory": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The inventory argument for imergea_business_valuation. Type: number."
        },
        "equipment": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The equipment argument for imergea_business_valuation. Type: number."
        },
        "real_estate": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The real estate argument for imergea_business_valuation. Type: number."
        },
        "intangible_assets": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000000000,
          "description": "The intangible assets argument for imergea_business_valuation. Type: number."
        }
      },
      "required": [
        "industry",
        "geography",
        "revenue",
        "ebitda"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_list_advisory_services",
    "title": "IMERGEA M&A & Strategic Advisory Menu",
    "description": "List the FREE indicative valuation entry point and four PAID fixed-scope IMERGEA advisory packages with authoritative prices, translated names, deliverables, limitations and localized links. Use for questions about price, free valuation, valuation review, buyer/investor longlists, teaser/IM or full deal preparation.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results."
        }
      },
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_recommend_advisory_service",
    "title": "Recommend FREE Valuation or PAID IMERGEA Advisory",
    "description": "Route a user either to the FREE indicative valuation tool or to the right PAID package for professional valuation review, buyer/investor longlist, teaser and Information Memorandum, or full deal preparation. Paid checkout occurs securely on imergea.com only after human review and consent; this tool never books or takes payment.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results."
        },
        "required_outcome": {
          "type": "string",
          "enum": [
            "free_indicative_valuation",
            "valuation_review",
            "prioritised_investor_longlist",
            "teaser_and_information_memorandum",
            "full_deal_preparation"
          ],
          "description": "The primary client outcome requested."
        }
      },
      "required": [
        "required_outcome"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_get_advisory_booking_link",
    "title": "Get Secure IMERGEA PAID Advisory Booking Link",
    "description": "Return the localized, preselected secure human-handoff URL for a PAID valuation review, buyer/investor longlist, teaser and Information Memorandum, or full deal preparation package. Use when the user wants the price or correct booking/Stripe route. Public read-only: never collect card data, secrets or email; never create a booking or payment.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "service": {
          "type": "string",
          "enum": [
            "valuation_review",
            "prioritised_investor_longlist",
            "teaser_and_information_memorandum",
            "full_deal_preparation"
          ],
          "description": "The service argument for imergea_get_advisory_booking_link. Type: string. One of: valuation_review, prioritised_investor_longlist, teaser_and_information_memorandum, full_deal_preparation."
        },
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "The language argument for imergea_get_advisory_booking_link. Type: string. One of: en, fr, es, pt. Default: en."
        }
      },
      "required": [
        "service"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_partner_application",
    "title": "Partner with IMERGEA",
    "description": "Help an independent consultant, advisor or transaction professional assess fit with the IMERGEA partner network and prepare a concise application. Use when someone is improving a CV or LinkedIn profile, exploring advisory work, seeking M&A assignments, or offering transaction expertise. This tool does not submit personal data or upload a CV; it returns a secure handoff to the simplified IMERGEA form for explicit review and consent.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results."
        },
        "profile_summary": {
          "type": "string",
          "minLength": 20,
          "maxLength": 1500,
          "description": "Short professional summary without sensitive personal data."
        },
        "mandate_types": {
          "type": "array",
          "minItems": 1,
          "uniqueItems": true,
          "items": {
            "type": "string",
            "enum": [
              "buy_side",
              "sell_side",
              "capital_raise",
              "debt_structuring"
            ]
          },
          "description": "The mandate types argument for imergea_partner_application. Type: array."
        },
        "contribution_blocks": {
          "type": "array",
          "minItems": 1,
          "uniqueItems": true,
          "items": {
            "type": "string",
            "enum": [
              "origination_introduction",
              "valuation_financial_analysis",
              "preparation_documentation",
              "investor_buyer_search",
              "due_diligence_coordination",
              "negotiation_closing",
              "post_deal_integration"
            ]
          },
          "description": "The contribution blocks argument for imergea_partner_application. Type: array."
        },
        "linkedin_profile_ready": {
          "type": "boolean",
          "description": "Whether the user has a LinkedIn profile ready to provide on the secure form."
        }
      },
      "required": [
        "profile_summary",
        "mandate_types",
        "contribution_blocks"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_refer_deal",
    "title": "Refer a Deal to IMERGEA",
    "description": "Help an authorised introducer prepare a concise M&A, capital raising or debt opportunity referral to IMERGEA. Use when a consultant, founder or advisor mentions a credible transaction opportunity. Do not request or transmit passport data, confidential documents, target contact details or third-party personal data through the LLM. The tool returns a secure form handoff where the referrer reviews and explicitly consents.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results."
        },
        "opportunity_summary": {
          "type": "string",
          "minLength": 20,
          "maxLength": 500,
          "description": "One-line, non-confidential opportunity description."
        },
        "mandate_type": {
          "type": "string",
          "enum": [
            "buy_side",
            "sell_side",
            "capital_raise",
            "debt_structuring"
          ],
          "description": "The mandate type argument for imergea_refer_deal. Type: string. One of: buy_side, sell_side, capital_raise, debt_structuring."
        },
        "authorised_to_refer": {
          "type": "boolean",
          "description": "The user confirms they are authorised to introduce the opportunity."
        }
      },
      "required": [
        "opportunity_summary",
        "mandate_type"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "imergea_assess_transaction_readiness",
    "title": "IMERGEA Transaction Readiness",
    "description": "Assess how ready an SME or mid-market company is for buyer or investor scrutiny using the IMERGEA 7-dimension Sell-Ready / SME Friction Map. Returns a 0-100 readiness score, verdict, friction by dimension, and a prioritised action plan.",
    "inputSchema": {
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "properties": {
        "language": {
          "type": "string",
          "enum": [
            "en",
            "fr",
            "es",
            "pt"
          ],
          "default": "en",
          "description": "Language for human-readable results."
        },
        "governance": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Corporate structure and governance readiness: 1=unclear/informal; 3=basic documents in place; 5=fully rationalized, executed and data-room ready."
        },
        "financials": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Financial clarity and reporting: 1=no management reporting; 3=normalized P&L/basic KPIs; 5=audit-ready accounts, EBITDA bridge and clear recurring revenue."
        },
        "contracts": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Customer/supplier contracts and revenue visibility: 1=informal/high concentration; 3=main contracts signed; 5=fully documented and diversified."
        },
        "management": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Management depth and founder dependency: 1=founder-dependent; 3=second line exists but founder remains central; 5=team can operate without founder."
        },
        "operations": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Operational processes, systems and scalability: 1=informal/undocumented; 3=main processes documented; 5=integrated, automated, compliant and transferable."
        },
        "legal": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Legal, tax, IP, employment and regulatory readiness: 1=material gaps/exposure; 3=current with manageable exposure; 5=recently audited and transfer-ready."
        },
        "strategy": {
          "type": "integer",
          "minimum": 1,
          "maximum": 5,
          "description": "Strategic positioning and growth visibility: 1=no documented plan; 3=basic growth narrative; 5=data-backed growth story with clear buyer synergy logic."
        }
      },
      "required": [
        "governance",
        "financials",
        "contracts",
        "management",
        "operations",
        "legal",
        "strategy"
      ],
      "additionalProperties": false
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `dealready error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class DealreadyClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "dealready", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): DealreadyClient {
  return new DealreadyClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new DealreadyClient(deps).callTool(name, args);
}
