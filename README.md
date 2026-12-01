# casper.dev

My personal portfolio: a single, fast, fully static page listing what I've built.

## Stack

- Next.js 16 (App Router, every route prerendered as static)
- React 19 Server Components, no client-side JavaScript of its own
- Tailwind CSS 4
- Biome + Bun

## Development

```bash
bun install
bun run dev
```

Projects and contact links live in `src/lib/content.ts`. Numbers, detections and text for the home-soc page live in `src/lib/soc.ts`; set `after` to a number once it has been measured.
