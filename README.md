# casper.dev

My personal portfolio: a fast, mostly static site listing what I've built, plus a write-up of my home SOC at `/soc`.

## Stack

- Next.js 16 (App Router). `/` is static; `/soc` is prerendered and revalidated every 5 minutes.
- React 19 Server Components by default. Client components only where there is interaction: glossary tooltips, annotated diagrams, section navigation and presentation mode (lazy-loaded).
- Tailwind CSS 4, TypeScript 7, Biome, Bun.

## Development

```bash
bun install
bun run dev
bun run check:write
bun run build
```

## Content

- `src/lib/content.ts`: projects and contact links.
- `src/lib/soc.ts`: everything on the home-soc page: numbers, detections, write-ups, diagram annotations. Set `after` to a number once it has been measured.
- `src/lib/glossary.ts`: glossary entries. Reference them from any text in `soc.ts` with `[[id]]` or `[[id|label]]`; wrap technical values in backticks.

## Live SOC data

`/api/soc-stats` accepts Ed25519-signed, aggregated stats pushed from the SOC server and stores them in Upstash Redis. The page re-verifies the signature on every read. Both payload versions are accepted (`v: 1` hourly, `v: 2` every 15 minutes with many more aggregates). Each accepted v2 push also updates `soc-history.json` (one row per UTC day, max 90 days), which is strictly validated on read and ignored if invalid. `/api/honeypot-stats` works the same way for the honeypot (`kind: "honeypot"`, stored as `honeypot-stats.json`). The two endpoints share the verification core in `src/lib/signed-envelope.ts` but never accept each other's payloads. Run `bun run test` to check the validation against signed payloads. Required env vars: `SOC_STATS_PUBLIC_KEY` and `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or the Vercel integration's `KV_REST_API_URL` + `KV_REST_API_TOKEN`).

## Security headers

Set in `next.config.ts`: CSP, `X-Frame-Options`, `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy` and `Permissions-Policy`. HSTS is set only in Cloudflare (12 months, `includeSubDomains`), so one policy covers every response, redirects and subdomains included; the whole `.dev` TLD is already HSTS-preloaded.

CSP relaxed minimally and on one route only, for the WebAssembly player: `/honeypot` gets `'wasm-unsafe-eval'` in `script-src` via a route-specific `headers()` rule (it overrides the global CSP header), because the asciinema player runs its terminal emulator as WebAssembly. It permits compiling WebAssembly only, not `eval` of JavaScript. Every other route keeps the stricter CSP without it.

`script-src` keeps `'unsafe-inline'` because Next.js inlines its RSC bootstrap scripts. Removing it requires a per-request nonce, which would force every page to render dynamically. The site has no user input, forms or third-party scripts, so the static pages are worth more than the nonce here.
