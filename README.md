# Neil D. Cabanero — Student Developer Portfolio

A responsive, single-page portfolio built with plain HTML, CSS, and JavaScript. The visual system uses a restrained color palette, strong typography, open layouts, subtle separators, and purposeful interaction states.

## Run locally

No package installation or build step is required.

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Included features

- Single-page layout with sticky navigation and active-section indication
- Responsive desktop, tablet, and mobile layouts
- Light/dark mode with saved preference and system-theme detection
- Short, origin-anchored mobile navigation transition
- Pressed, hover, and focus feedback with reduced-motion support
- Two public GitHub projects with repository and verified live-site links
- Public GitHub REST API enrichment with saved local fallback details
- SEO metadata, social preview artwork, and SVG favicon
- Keyboard skip link, visible focus styles, and accessible navigation/theme controls

## Project information

- **Palay Patrol** — mobile-based rice pest detection, hotspot monitoring, treatment recommendations, and infestation trend prediction. The portfolio links to the main source repository, the Vercel-oriented repository, and the available web/mobile app URLs.
- **MyMEEDO** — MEEDO San Jose public-facing website. The portfolio links to the public repository and its configured homepage.

Repository primary language and MyMEEDO's configured homepage are refreshed from the public GitHub REST API. No API token or secret is embedded in the frontend. Saved details remain visible when the API is unavailable.

## Before publishing

The supplied starter project did not include a real résumé PDF, profile photograph, direct email address, LinkedIn URL, or confirmed education details. The portfolio intentionally does not invent or link to these. Add them only when you have the actual information and files. See [HOSTING_GUIDE.md](HOSTING_GUIDE.md).

## Deployment

See [HOSTING_GUIDE.md](HOSTING_GUIDE.md) for Vercel settings. This is a static site: no framework preset, build command, runtime environment variables, or custom routing configuration is required.
