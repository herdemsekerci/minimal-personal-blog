# Minimal-Personal-Blog — design spec

Status: **v0.3** (2026-12-14) — design locked; the generator works locally.
v0.3 ports the Stitch export ("milo.log" — dusk palette, white reading sheet,
dark navy) over the v0.2 old-school pass. Both themes verified in the browser
on the *generated* site, not just the mockups. Not deployed yet.

## One-line identity

A nerd tech-guy text pad. A reading pad, not a platform.

## Design principles

1. **Reading first.** The site exists to be read. Every element must justify
   itself by helping reading or by carrying information.
2. **Boring on purpose.** Static HTML + one CSS file. No JS for reading, no
   framework decay, no tracking. If it can be deleted, it should be.
3. **OS-native chrome, with an override.** Light/dark follows
   `prefers-color-scheme` by default; a small text toggle in the nav sets an
   explicit choice that beats the OS and persists in `localStorage`. It's the
   site's only reading-time JS — inline, runs once, never touches the article.
   (Exception: the post-page copy button on code blocks is an enhancement
   only — reading works fine without it.)
4. **Portable content.** Posts are plain Markdown in a git repo. The renderer
   is replaceable; the content outlives it.

## The dusk direction (v0.3)

The page is a **sheet floating on a dusk backdrop**.

- **Backdrop** (fixed, on `html`): layered radial gradients — gold `#FCBB6D`,
  rose `#D8737F`, mauve `#AB6C82`, violet `#685D79`, slate `#475C7A` over a
  `#1B314D` base. Quiet film grain (SVG `feTurbulence` data URI, opacity
  0.05 baked in) keeps it from banding.
- **Sheet** (`.sheet`): the reading surface. Light theme = white `#FFFFFF`
  with navy ink; dark theme = navy `#1B314D` with gold primary. The sheet is
  the only place long-form reading happens; the backdrop is atmosphere.

## Layout

- Single centered sheet column, `--measure: 70ch`. Generous padding, max-width
  cap so the backdrop stays visible on wide screens.
- Header: site title + nav (sentence-case: Posts / About / rss.xml), one
  hairline border below. No logo, no banner, no hero.
- Home: intro line → pinned callout (`.pinned`) → filter chips (`.chips`,
  static in the mockup) → year-grouped post lists. Rows are
  `date (mono) — title link` with a hover background shift and rose tag.
- Post: back-link, meta row with `/` separators, title, body.
- Footer: hairline, © line, rss/source links. That's all.

## Type

Three loaded families (Google Fonts `<link>`, system fallbacks):

- **Schibsted Grotesk** — display: site title, nav, headings.
- **Commissioner** — body reading text, 18px, line-height ~1.7.
- **Spline Sans Mono** — dates, meta, rss link, captions: the "metadata
  voice". Mono = metadata, sans = reading.

## Color (tokens in `design/style.css`)

- Light: white sheet `#FFFFFF`, navy ink `#14243A`, links `#1B314D`,
  hairline borders `#D4DCE6`, rose `#D8737F` for tags.
- Dark: navy sheet `#1B314D`, gold `#FCBB6D` primary/links, violet borders,
  rose tags.
- `color-scheme` tracks the *active* theme so scrollbars/controls match.
- Override mechanics: `:root[data-theme]` beats the media query; no attribute
  means follow OS. Toggle writes `theme` to localStorage.

## Shape & texture

- **4px radius** on sheets, chips, code blocks — barely there, keeps it human.
- **1px hairline borders** everywhere (no double rules, no shadows, no
  bevels — v0.2's print metaphors are out).
- **Grain** lives only in the html backdrop data URI (SVG-as-image is an
  isolated document; CSS vars don't reach it — opacity is baked in).

## Components

- `.post-list` / `.year-group` — log-file style rows grouped by year.
- `.article-body` — p, h2, ul/ol, hr, inline `code`, `.code-block` figure
  (titled, 4px radius, hairline border, inline-onclick copy button),
  blockquote (left rule), figure (full-measure image + mono caption),
  `.post-nav` (prev/next).
- Focus: visible `:focus-visible` outline in the link color.

## Content model (shipped)

- `posts/*.md` — front matter: `title`, `date` (YYYY-MM-DD), `tags` (list),
  optional `slug`, `pinned: true` (home callout), `draft: true` (skipped by
  the build). Filename convention `YYYY-MM-DD-slug.md`; slug falls back to the
  filename stem with the date prefix stripped.
- `about.md` — same pipeline, rendered without the meta row.
- `build.js` (CommonJS; deps are only `marked` + `gray-matter`) writes `site/`:
  `index.html` (intro → pinned callout → year-grouped log), `posts/<slug>.html`,
  `about.html`, `feed.xml` (Atom, newest 20), `style.css` (copied from
  `design/`), `img/` (copied from `assets/img/` when present).
- Reading time is computed at build time: words / 200, minimum 1 min.
- `server.js` — zero-dep static server for `site/` on :8642 with a 404 sheet
  fallback. `npm run dev` = build + serve.
- Optional later: tag index page, archive.

## Explicit non-goals

- Comments, reactions, analytics, newsletter pop-ups, social embeds,
  related-posts widgets, cookie banners, JS-based anything for reading.

## Open questions

- Site title / handle: currently placeholder `erdem@pad`.
- Domain + hosting (GitHub Pages? self-host on proxmox?).
- Tags needed at launch, or later?
- Reading time: compute at build time, or drop it?