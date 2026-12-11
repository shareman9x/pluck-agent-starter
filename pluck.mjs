#!/usr/bin/node
/**
 * pluck.mjs - zero-dependency Node.js client for the Pluck ecommerce/TikTok APIs
 * (https://plucklive.com/agents).
 *
 * Reads the API key from the PLUCK_API_KEY environment variable. Never hard-code
 * a key in this file: a free 30-day evaluation key with 10 calls per day can be
 * minted in one request, see README.md.
 *
 * Usage:
 *   node pluck.mjs <command> [args...]
 *
 * Commands:
 *   score-hook  "hook text"                TikTok 3-second hook score (0-3)
 *   url-markdown <url>                      Public page -> clean Markdown
 *   shopify-extract <url>                   Deterministic Shopify product extract
 *   domain-intel <domain>                   DNS/MX/NS + email auth + HTTPS headers
 *   seo-audit <url>                         Technical SEO + AI/GEO readiness score
 *   chat "your prompt"                      OpenAI-compatible chat completion
 *   all                                     Runs every command above once
 */
const BASE = "https://plucklive.com";
const KEY = process.env.PLUCK_API_KEY;

if (!KEY) {
  console.error("PLUCK_API_KEY is not set. Mint one at https://plucklive.com/api/keys/free");
  process.exit(2);
}

const enc = encodeURIComponent;

async function call(path) {
  const res = await fetch(BASE + path, {
    headers: { "x-pluck-key": KEY, accept: "application/json", "user-agent": "pluck-agent-starter/1.0" }
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text.slice(0, 300);
    try {
      const j = JSON.parse(text);
      msg = j.message || j.error || msg;
    } catch {}
    console.error(`HTTP ${res.status} for ${path}: ${msg}`);
    process.exit(1);
  }
  try {
    return JSON.parse(text);
  } catch {
    console.error(`Non-JSON response for ${path}: ${text.slice(0, 200)}`);
    process.exit(1);
  }
}

function show(label, data) {
  console.log(`--- ${label} ---`);
  console.log(JSON.stringify(data));
}

const [cmd, ...args] = process.argv.slice(2);

switch (cmd) {
  case "score-hook": {
    const hook = args.join(" ");
    if (!hook) { console.error("usage: node pluck.mjs score-hook \"hook text\""); process.exit(2); }
    show("score-hook", await call(`/api/v1/score-hook?hook=${enc(hook)}`));
    break;
  }
  case "url-markdown": {
    const url = args[0];
    if (!url) { console.error("usage: node pluck.mjs url-markdown <url>"); process.exit(2); }
    show("url-markdown", await call(`/api/v1/url-markdown?url=${enc(url)}`));
    break;
  }
  case "shopify-extract": {
    const url = args[0];
    if (!url) { console.error("usage: node pluck.mjs shopify-extract <url>"); process.exit(2); }
    show("shopify-extract", await call(`/api/v1/shopify-extract?url=${enc(url)}`));
    break;
  }
  case "domain-intel": {
    const domain = args[0];
    if (!domain) { console.error("usage: node pluck.mjs domain-intel <domain>"); process.exit(2); }
    show("domain-intel", await call(`/api/v1/domain-intel?domain=${enc(domain)}`));
    break;
  }
  case "seo-audit": {
    const url = args[0];
    if (!url) { console.error("usage: node pluck.mjs seo-audit <url>"); process.exit(2); }
    show("seo-audit", await call(`/api/v1/seo-meta-audit?url=${enc(url)}`));
    break;
  }
  case "chat": {
    const prompt = args.join(" ");
    if (!prompt) { console.error("usage: node pluck.mjs chat \"prompt\""); process.exit(2); }
    const res = await fetch(`${BASE}/api/x402/v1/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-pluck-key": KEY, "user-agent": "pluck-agent-starter/1.0" },
      body: JSON.stringify({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: prompt }] })
    });
    if (!res.ok) { console.error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`); process.exit(1); }
    show("chat", await res.json());
    break;
  }
  case "all": {
    show("score-hook", await call(`/api/v1/score-hook?hook=${enc("Stop buying bitter matcha")}`));
    show("url-markdown", await call(`/api/v1/url-markdown?url=${enc(BASE + "/tools/tiktok-hook-scorer")}`));
    show("domain-intel", await call(`/api/v1/domain-intel?domain=plucklive.com`));
    break;
  }
  default:
    console.error("commands: score-hook | url-markdown | shopify-extract | domain-intel | seo-audit | chat | all");
    process.exit(2);
}