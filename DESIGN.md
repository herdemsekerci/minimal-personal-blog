# Minimal-Personal-Blog — design spec

Status: **v0.4** (2026-12-15) — restyled: light is the default theme, dark
mode is a plain, conventional dark theme. Dusk palette and gradient backdrop
removed. Both themes verified in the browser on the *generated* site.

## One-line identity

A nerd tech-guy text pad. A reading pad, not a platform.

## Design principles

1. **Reading first.** The site exists to be read. Every element must justify
   itself by helping reading or by carrying information.
2. **Boring on purpose.** Static HTML + one CSS file. No JS for reading, no
   framework decay, no tracking. If it can be deleted, it should be.
3. **Light default, explicit dark.** Light is the only default theme — no
   OS-following. A small text toggle in the nav switches to the dark theme
   and persists the choice in `localStorage`. It's the site's only
   reading-time JS — inline, runs once, never touches the article.
   (Exception: the post-page copy button on code blocks is an enhancement
   only — reading works fine without it.)
4. **Portable content.** Posts are plain Markdown in a git repo. The renderer
   is replaceable; the content outlives it.

## The plain direction (v0.4)

The page is a **sheet on a flat page color**.

- **Backdrop** (on `html`): one flat color per theme — light `#F6F8FA`, dark
  `#010409`. No gradients, no grain; the sheet's hairline border does the work.
- **Sheet** (`.sheet`): the reading surface. Light theme = white `#FFFFFF`
  with near-black ink; dark theme = `#0D1117` with blue links. The sheet is
  the only place long-form reading happens.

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

- Light (default): white sheet `#FFFFFF` on `#F6F8FA`, ink `#1F2328`, links
  `#0969DA`, hairline borders `#D1D9E0`, plum `#A44670` for tags.
- Dark: sheet `#0D1117` on `#010409`, ink `#E6EDF3`, links `#58A6FF`,
  hairline borders `#30363D`, pink `#DB61A2` for tags — the conventional
  GitHub-dark treatment, no accent colors beyond that.
- `color-scheme` tracks the *active* theme so scrollbars/controls match.
- Override mechanics: `:root[data-theme="dark"]` is the only override; no
  attribute means light. Toggle writes `theme` to localStorage.

## Shape & texture

- **4px radius** on sheets, chips, code blocks — barely there, keeps it human.
- **1px hairline borders** everywhere (no double rules, no shadows, no
  bevels — v0.2's print metaphors are out).
- **Flat color only** — v0.4 dropped the grain data URI and gradient
  backdrop; texture is gone on purpose.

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