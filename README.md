# The New trysoup.dev

A data-driven static showcase that loads all company and project content at runtime from `./site.json`, works completely offline with zero external requests, and supports hash routing (`/#/projects/<id>`).

[Live demo](https://lumix1337.github.io/soup-frontend/)

## Build `dist` in one command

```bash
npm ci && npm run build
```

This type-checks the project and produces a self-contained static build in `dist/` with `index.html`, `site.json`, bundled local OFL fonts, styles, scripts, and `images/`.

### Useful commands

- **Package `dist.zip`** (with `index.html` at archive root, no parent folder): `npm run package`
- **Run unit tests** (normalization, XSS safety, sorting, filters, routing): `npm test`
- **Run static gate checks** on `dist.zip`: `npm run verify`
- **Local static preview** (matches the judging server, no rewrites):
  ```bash
  cd dist && python3 -m http.server 8000
  ```
- **Test with awkward stress data:** copy `fixtures/site.stress.json` over `dist/site.json` and reload.

---

## Notes

**Who I designed for.** The primary audience is a non-technical visitor who needs to understand what the company does within ten seconds on the first screen, then immediately tell for every project what it does, who it is for, and whether it can be used today. A secondary audience is developers and researchers opening `/#/projects/<id>` for install commands, metrics, capabilities, and links.

**Main decisions.** I built the site with Vite, Preact, TypeScript, and tokenized plain CSS to keep the uncompressed first load around 226 KB (well below the 1500 KB uncompressed limit) while keeping the codebase small and React-familiar. Visually, I combined `trysoup.dev`'s brand palette and offline OFL `Geist` / `Geist Mono` fonts with `Pixelify Sans` raster numerals in a bold 4-act structure: an asymmetric Hero with a quick project lineup, a full-bleed inverted high-contrast Bento readiness band, full-width featured Showcase cards paired with two-part modular project cards, and a full-bleed terracotta 3D wireframe footer rendered dynamically from `company.name`. A dedicated normalization layer treats missing, `null`, empty strings, and empty arrays identically, keeps all JSON text plain, restricts clickable links to `http:`, `https:`, and `mailto:`, resolves `parent`/`children` links, and preloads images so missing files leave no empty boxes. Cards never clip text, wrap unbroken strings cleanly from 360 px upward, sort by readiness first, and pair with search, status/category/tag filters (tested to 40 projects), and a system-following dark theme toggle.

**What I would change next.** Add Playwright + Lighthouse CI thresholds per commit, keyboard shortcuts such as `/` to focus search, and highlighted search snippets across long descriptions.

**What I used AI tools for.** Used an AI assistant to inspect `trysoup.dev` tokens, review accessibility and dark-mode CSS details, scaffold unit tests, and iterate on visual polish across real, stress, and 40-project builds.
