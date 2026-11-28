# Maheendra Menon — Personal Site

A portfolio and work archive for Maheendra Menon, CSE student in Kerala: four projects with
written case studies, a certificates archive, and a contact section.

Live at **[portfolio-six-rho-47.vercel.app](https://portfolio-six-rho-47.vercel.app)**

Plain HTML, CSS and JavaScript — no framework, no build step. Every page is a file you can
open directly.

## Stack

- **Markup / styling** — hand-written HTML and CSS, no preprocessor
- **Scripting** — vanilla JS (`script.js`, `theme-init.js`)
- **Type** — Space Grotesk (display) and IBM Plex Mono (labels, metadata)
- **Deployment** — Vercel, static output

## Features

- **Theme system** — light and dark palettes driven by `data-theme` on `<html>`. `theme-init.js`
  runs before first paint so there is no flash of the wrong theme, and the toggle uses the View
  Transitions API for the wipe between states.
- **Scroll-driven reveals** — sections animate in via `IntersectionObserver`, with the initial
  name reveal handled separately.
- **Certificates archive** — native `<details>`/`<summary>` accordions, so it works and prints
  correctly without JavaScript.
- **Case studies** — one page per project, sharing `case-study.css`.

## Structure

```
index.html                  Home: intro, about, work, certificates, contact
script.js                   Reveals, scroll meter, theme toggle, nav
theme-init.js               Pre-paint theme setup
styles.css                  Base styles, layout, theme + palette rules
case-study.css              Shared styles for the project pages
syndeo.css                  SYNDEO case study additions
mavis.html                  Case study — Mavis
kevin.html                  Case study — Kevin
gesture-math.html           Case study — Gesture Math
syndeo.html                 Case study — SYNDEO
disaster alert app.html.html  Case study — Disaster Alert
sitemap.xml                 Sitemap
assets/                     Logos, project marks, certificate images
```

## Running locally

No install or build required:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly works too, though the theme wipe and some reveals behave better
over HTTP.

## Deploying

The repository is connected to Vercel, which serves the root as a static site. Push to `main`
and it builds. Certificate files are also served from GitHub Pages (`maheendrahx.github.io/Portfolio`)
so the full-size images open outside the site layout.

## Notes

- The site is deliberately restrained: monochrome, one accent, `01 / 02 / 03` section numbering,
  and a paper-grain overlay for texture.
- Project copy is written to describe what each project is and what it does not yet do, rather
  than to oversell it.
