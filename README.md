# serviceroad.ca

The marketing site for Service Road Ops: a static site on Cloudflare Pages with a small Cloudflare Worker API. **Live:** [serviceroad.ca](https://serviceroad.ca) · **Product demo:** [demo.serviceroad.ca/try](https://demo.serviceroad.ca/try)

## What's here

- **Homepage.** A scroll-driven story built on real product screens and photoreal renders. It uses native scroll with no scroll-jacking, respects `prefers-reduced-motion`, and has a Night/Paper theme toggle (Paper is for high glare outdoors).
- **"Ask us anything" hero.** Visitors ask questions in plain language; a Worker answers only from a published fact sheet (`worker/src/ask.js`, Workers AI) and points to the demo or a person for anything else.
- **Estimator and quote requests.** `/quote` prices add-ons and project work from one source of truth (`quote/pricing.js`), shared by the estimator, every solution page and the Worker. Requests are saved to D1 and emailed through Cloudflare Email Routing.
- **Generated pages.** Solution, industry and role pages are generated from data in Python (`tools/build_pages.py`, `tools/build_field_pages.py`), with FAQ and Service structured data.
- **3D render pipeline.** Blender scenes (`render/`) render headless with Cycles on GPU jobs in Azure Container Apps (`render/cloud/`), and are finished in Final Cut Pro from generated FCPXML (`render/fcp/`).

## Engineering notes

- No framework and no build step for the site itself: vanilla JS modules and CSS design tokens (`assets/sr-tokens.css`). Third-party scripts (GSAP, Lenis) are self-hosted, so the page loads nothing from other domains.
- Real product screens are captured at 2x/3x from the live demo with Playwright (`assets/morning/`) rather than drawn as mock-ups.
- Claims are kept to what the product actually does. Anything not built yet is labelled "built to order" on its page.
- Edge security: a WAF rule blocks common probe paths, and Pages headers are in `_headers`.

## Stack

HTML · CSS · vanilla JavaScript · Cloudflare Pages · Cloudflare Workers + D1 + Workers AI + Email Routing · Python page generators · Blender 5 Cycles · Azure Container Apps GPU jobs · Final Cut Pro (FCPXML)

## Running locally

```bash
python3 -m http.server 8790          # the site
cd worker && npx wrangler dev        # the /api Worker (needs your own D1 database and bindings)
python3 tools/build_pages.py         # regenerate solution, industry and role pages
```

---

Built by Service Road, Northern Alberta. This is a cleaned public copy for portfolio review: infrastructure identifiers and private history are removed.

© 2026 Service Road. All rights reserved. The source and media are shared for review, not licensed for reuse.
