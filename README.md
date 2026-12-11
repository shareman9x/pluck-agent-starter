# pluck-agent-starter

A zero-dependency Node.js starter kit for the [Pluck](https://plucklive.com) ecommerce and
TikTok Shop agent APIs — [agents page](https://plucklive.com/agents), [pricing](https://plucklive.com/pricing).

Built as an open-source example for a Pluck Taskmarket bounty.

## What this shows

Three ways an agent can use Pluck, all from one file with no npm installs:

1. **Pay-per-call x402 v2 over Base USDC** — `POST /api/x402/*` endpoints answer a
   `402 Payment Required` with a `PAYMENT-REQUIRED` challenge and accept a
   `PAYMENT-SIGNATURE` header (EIP-3009 USDC authorization). Tempo MPP (OUSD/USDC.e) is
   offered on the same routes.
2. **Free evaluation key** — 10 calls/day for 30 days across `/api/v1/*` and the MCP
   server, minted with a single POST and no wallet.
3. **MCP server over HTTP** — 23 tools, connectable from Claude Code, Cursor, or Claude
   Desktop. Official registry id: `com.plucklive/pluck`.

## Quick start

```bash
git clone https://github.com/shareman9x/pluck-agent-starter
cd pluck-agent-starter

# 1. Mint a free evaluation key (valid 30 days, 10 calls/day)
curl -s -X POST "https://plucklive.com/api/keys/free" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@brand.com"}'
# -> {"ok":true,"apiKey":"plk1...","dailyCallLimit":10,...}

# 2. Export it (the script reads PLUCK_API_KEY, never a hard-coded key)
export PLUCK_API_KEY="plk1..."

# 3. Run any endpoint
node pluck.mjs score-hook "Stop buying bitter matcha"
node pluck.mjs url-markdown https://plucklive.com/tools/tiktok-hook-scorer
node pluck.mjs shopify-extract https://example.com/products/demo
node pluck.mjs domain-intel plucklive.com
node pluck.mjs seo-audit https://plucklive.com/pricing
node pluck.mjs chat "Reply with one word: ready"
node pluck.mjs all
```

Or with `npx` after linking: `npx pluck all`.

## Connect the MCP server

Claude Code (one line):

```bash
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

Claude Desktop or Cursor (`claude_desktop_config.json` / `mcp.json`):

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp"
    }
  }
}
```

Send the same key as `x-pluck-key` when the MCP transport supports custom headers.

## Commands

| Command | Pluck endpoint | What it does |
| --- | --- | --- |
| `score-hook` | `GET /api/v1/score-hook` | Scores a 3-second TikTok opening line 0-3 with Google Jev, returns per-bucket probabilities |
| `url-markdown` | `GET /api/v1/url-markdown` | Deterministic zero-LLM page to Markdown: title, headings, price, links, JSON-LD |
| `shopify-extract` | `GET /api/v1/shopify-extract` | Shopify/store product extractor: price, currency, variants, stock, images |
| `domain-intel` | `GET /api/v1/domain-intel` | DNS A/MX/NS, SPF/DMARC, provider, live HTTPS security headers |
| `seo-audit` | `GET /api/v1/seo-meta-audit` | Technical SEO plus AI/GEO readiness score, robots.txt and llms.txt audit |
| `chat` | `POST /api/x402/v1/chat/completions` | OpenAI SDK-compatible completion on gemini-3.5-flash-lite |
| `all` | three of the above | Demo run of the whole surface |

Errors are reported with the HTTP status and the server message and exit non-zero, so the
script composes in CI without swallowing failures.

## Real captured output

Run on 2026-12-11 with a free evaluation key against the live API. Full transcript:
[examples/sample-output.txt](examples/sample-output.txt).

```
$ node pluck.mjs score-hook "Stop buying bitter matcha"
{"score":1.62,"verdict":"strong","probabilities":{"0":0.0974,"1":0.3344,"2":0.4177,"3":0.1505},"engine":"gemini-decision-1","latencyMs":193}

$ node pluck.mjs domain-intel plucklive.com
{"domain":"plucklive.com","httpsReachable":true,"httpStatus":200,"serverHeader":"Vercel","dnsProvider":"1-you.njalla.no","hasSpf":false,"hasDmarc":false,"securityScore":50,"latencyMs":45}
```

## Notes on honesty

- The free key is an evaluation tier: 10 calls/day. Paid calls are per-call Base USDC
  over x402 v2, or a $5 one-time unlimited `x-pluck-key`.
- No key is stored in this repository. Set `PLUCK_API_KEY` in the environment.
- No affiliation is implied. This is a client example built to exercise the public,
  documented endpoints.

## License

MIT, see [LICENSE](LICENSE).