# Paladin Web Studio

Marketing website for Paladin Web Studio, a small studio that builds websites and custom software for US small businesses such as cafés, clinics, salons and shops. The site explains the offer and prices, shows three sample designs, and lets a business owner request a free homepage mockup.

**Live site:** https://paladin-web-studio.pages.dev

![Paladin Web Studio home page](docs/screenshot.png)

## Built with

- Plain HTML, CSS and a little JavaScript (no build step) in `site/`
- Cloudflare Pages, with a Pages Function (`functions/api/mockup.js`) that saves mockup requests to Cloudflare KV (binding `LEADS`)
- Brand assets rendered from small HTML files with headless Chrome (`brand/src/`, `tools/shot.mjs`)

## Features

- One-page site: who it is for, what gets built, a 3-step process, pricing, FAQ and a mockup request form
- Three clearly labeled sample sites with fictional businesses (`site/samples/`): a bakery with a pickup-ordering demo, a physical-therapy clinic with a booking demo, and a barber shop with a service menu and booking demo. The demos never send anything.
- Form handler with field length limits, stored server-side; a thank-you page after sending
- Privacy policy, custom 404, sitemap, robots.txt, Open Graph image and JSON-LD
- Brand kit in `brand/`: logo mark, wordmark (light and dark), social images and app icons (see `brand/README.md`)

## Run it locally

```bash
npx wrangler pages dev site --kv LEADS     # full preview with the form working
# or a quick static preview:
cd site && python3 -m http.server 8000
```

Screenshot tool: `CHROME_BIN=/path/to/chrome node tools/shot.mjs http://127.0.0.1:8000/ out.png 1440 full`.

## Credits

Built by Aaron Allen. Images were AI-generated for this site. MIT licensed (see `LICENSE`).
