#!/usr/bin/env node
// builds site/ from posts/*.md + about.md + design/style.css
// no frameworks, no plugins — this file IS the static site generator.

const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = __dirname;
const OUT = path.join(ROOT, "site");

// ---- site config -------------------------------------------------------

const SITE = {
  title: "erdem.dev",
  author: "erdem",
  url: "https://herdemsekerci.github.io/minimal-personal-blog", // swap for erdem.dev when DNS is ready
  intro: "notes from a nerd tech guy. plain text, few features, on purpose.",
};

// GitHub Pages serves 404.html at whatever depth was requested, so relative
// asset links break there. The 404 sheet gets an absolute <base> derived from
// SITE.url; server.js strips it again for local preview (site served at /).
const SITE_BASE = new URL(SITE.url).pathname.replace(/\/+$/, "") + "/";

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
  '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '  <link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500&family=Schibsted+Grotesk:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap" rel="stylesheet">';

const THEME_JS = `<script>
    // theme override lives in localStorage and beats the OS; no attribute = follow OS.
    // This is the only JS on the site (plus a copy-button nicety), and it never runs while you read.
    (function () {
      var saved = localStorage.getItem("theme");
      if (saved) document.documentElement.setAttribute("data-theme", saved);
      window.toggleTheme = function () {
        var el = document.documentElement;
        var current = el.getAttribute("data-theme") ||
          (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        var next = current === "dark" ? "light" : "dark";
        el.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
        var btn = document.getElementById("theme-toggle");
        if (btn) btn.textContent = next;
      };
      document.addEventListener("DOMContentLoaded", function () {
        var btn = document.getElementById("theme-toggle");
        if (btn && !btn.textContent) {
          btn.textContent = document.documentElement.getAttribute("data-theme") ||
            (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
        }
      });
    })();
  </script>`;

// ---- markdown ----------------------------------------------------------

const renderer = new marked.Renderer();

// fenced code -> titled .code-block figure with a copy button
renderer.code = function (tokenOrCode, infostring) {
  const text = typeof tokenOrCode === "object" ? tokenOrCode.text : tokenOrCode;
  const lang = typeof tokenOrCode === "object" ? tokenOrCode.lang : infostring;
  const label = lang ? escapeHtml(String(lang).split(/\s+/)[0]) : "code";
  return (
    '<figure class="code-block"><div class="bar"><span>' +
    label +
    '</span><button class="copy-btn" type="button" title="copy" onclick="navigator.clipboard.writeText(this.closest(\'.code-block\').querySelector(\'pre\').textContent).then(function(){var b=this;b.textContent=\'copied\';setTimeout(function(){b.textContent=\'copy\'},1200)}.bind(this)).catch(function(){})">copy</button></div>' +
    "<pre><code>" +
    escapeHtml(text) +
    "</code></pre></figure>"
  );
};

marked.setOptions({ renderer });

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---- content loading ----------------------------------------------------

function parseDate(v) {
  // front matter dates come in as Date or "YYYY-MM-DD"; keep the string form
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v || "").slice(0, 10);
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function loadPosts() {
  const dir = path.join(ROOT, "posts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const file = fs.readFileSync(path.join(dir, f), "utf8");
      const { data, content } = matter(file);
      const stem = f.replace(/\.md$/, "");
      const slug = data.slug || stem.replace(/^\d{4}-\d{2}-\d{2}-/, "") || slugify(stem);
      const words = content.split(/\s+/).filter(Boolean).length;
      return {
        slug,
        title: data.title || slug.replace(/-/g, " "),
        date: parseDate(data.date),
        tags: [].concat(data.tags || []).map(String),
        pinned: !!data.pinned,
        draft: !!data.draft,
        minutes: Math.max(1, Math.round(words / 200)),
        html: marked.parse(content),
      };
    })
    .filter((p) => !p.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug < b.slug ? 1 : -1));
}

// ---- layout ----------------------------------------------------------------

function layout({ title, prefix, description, head, main, baseHref }) {
  return `<!doctype html>
<html lang="en">
<head>
${baseHref ? `  <base href="${baseHref}">\n` : ""}  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${escapeHtml(title)}</title>
  ${description ? `<meta name="description" content="${escapeHtml(description)}">` : ""}
  ${FONTS}
  <link rel="stylesheet" href="${prefix}style.css">
  <link rel="alternate" type="application/atom+xml" title="${escapeHtml(SITE.title)}" href="${prefix}feed.xml">
  ${THEME_JS}
</head>
<body>

  <div class="sheet">
    <header class="site-header">
      <a class="site-title" href="${prefix}index.html">${escapeHtml(SITE.title)}</a>
      <nav aria-label="site">
        <a href="${prefix}index.html">Posts</a>
        <a href="${prefix}about.html">About</a>
        <a class="rss" href="${prefix}feed.xml">feed</a>
        <button id="theme-toggle" class="theme-toggle" type="button" title="switch light/dark" aria-label="switch between light and dark mode" onclick="toggleTheme()"></button>
      </nav>
    </header>

    <main>
${main}
    </main>

    <footer class="site-footer">
      <span>© ${new Date().getFullYear()} ${escapeHtml(SITE.author)}</span>
      <span><a href="${prefix}feed.xml">feed</a> · <a href="https://github.com/herdemsekerci/minimal-personal-blog">source</a></span>
    </footer>
  </div>

</body>
</html>
`;
}

function postMeta(p) {
  const tags = p.tags
    .map((t) => ` <a class="tag" href="../tags/${slugify(t)}.html">#${escapeHtml(t)}</a>`)
    .join("");
  return `<p class="article-meta">
            <time datetime="${p.date}">${p.date}</time>
            <span class="sep">/</span>
            <span>${p.minutes} min read</span>${tags}
          </p>`;
}

// ---- pages ---------------------------------------------------------------------

function renderHome(posts) {
  const pinned = posts.filter((p) => p.pinned);
  const rest = posts;

  let pinnedHtml = "";
  if (pinned.length) {
    const p = pinned[0];
    pinnedHtml = `      <aside class="pinned" aria-label="pinned post">
        <div class="meta">
          <span class="tag">#pinned</span>
          <span class="read">${p.date} · ${p.minutes} min</span>
        </div>
        <a class="title" href="posts/${p.slug}.html">${escapeHtml(p.title)}</a>
      </aside>

`;
  }

  // group by year, newest year first
  const years = {};
  for (const p of rest) {
    const y = p.date.slice(0, 4) || "----";
    (years[y] = years[y] || []).push(p);
  }
  const yearHtml = Object.keys(years)
    .sort()
    .reverse()
    .map((y) => {
      const rows = years[y]
        .map((p) => {
          const tag = p.tags.length
            ? `<a class="tag" href="tags/${slugify(p.tags[0])}.html">#${escapeHtml(p.tags[0])}</a>`
            : "";
          return `          <li><a class="row-link" href="posts/${p.slug}.html"><span class="left"><time datetime="${p.date}">${p.date}</time><span class="title">${escapeHtml(p.title)}</span></span></a>${tag}</li>`;
        })
        .join("\n");
      return `      <section class="year-group">
        <h2 class="year-label">${y}</h2>
        <ul class="post-list">
${rows}
        </ul>
      </section>
`;
    })
    .join("\n");

  const main = `<p class="intro">${escapeHtml(SITE.intro)}</p>

${pinnedHtml}      <div class="section-head">
        <h1>Posts</h1>
      </div>

${yearHtml}`;

  return layout({
    title: `${SITE.title} — notes`,
    prefix: "",
    description: SITE.intro,
    main,
  });
}

function renderPost(p, posts) {
  const i = posts.indexOf(p);
  const newer = i > 0 ? posts[i - 1] : null;
  const older = i < posts.length - 1 ? posts[i + 1] : null;

  const postNav = [];
  if (newer) postNav.push(`<a href="${newer.slug}.html">← newer: ${escapeHtml(newer.title)}</a>`);
  postNav.push(`<a href="../index.html">index</a>`);
  if (older) postNav.push(`<a href="${older.slug}.html">older: ${escapeHtml(older.title)} →</a>`);

  const main = `      <article>
        <a class="back-link" href="../index.html">← all posts</a>

        <header class="article-header">
          ${postMeta(p)}
          <h1>${escapeHtml(p.title)}</h1>
        </header>

        <div class="article-body">

${p.html.trim()}

        </div>

        <nav class="post-nav">
          ${postNav.join("\n          ")}
        </nav>
      </article>
`;

  return layout({
    title: `${p.title} — ${SITE.title}`,
    prefix: "../",
    description: p.title,
    main,
  });
}

function renderAbout(posts) {
  const file = path.join(ROOT, "about.md");
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const main = `      <article>
        <a class="back-link" href="index.html">← all posts</a>

        <header class="article-header">
          <h1>${escapeHtml(data.title || "about")}</h1>
        </header>

        <div class="article-body">

${marked.parse(content)}

        </div>
      </article>
`;
  return layout({
    title: `${data.title || "about"} — ${SITE.title}`,
    prefix: "",
    description: data.description || "",
    main,
  });
}

function render404() {
  const main = `      <section class="section-head">
        <h1>404</h1>
      </section>

      <p class="intro">nothing lives at this path.</p>

      <p><a class="back-link" href="index.html">← all posts</a></p>
`;
  return layout({
    title: `404 — ${SITE.title}`,
    prefix: "",
    description: "",
    baseHref: SITE_BASE,
    main,
  });
}

function renderTagPage(tag, posts) {
  const tagged = posts.filter((p) => p.tags.includes(tag));
  const rows = tagged
    .map(
      (p) =>
        `          <li><a class="row-link" href="../posts/${p.slug}.html"><span class="left"><time datetime="${p.date}">${p.date}</time><span class="title">${escapeHtml(p.title)}</span></span></a></li>`
    )
    .join("\n");

  const main = `      <section class="section-head">
        <h1>#${escapeHtml(tag)}</h1>
      </section>

      <p class="intro">${tagged.length} post${tagged.length === 1 ? "" : "s"} tagged #${escapeHtml(tag)}.</p>

      <ul class="post-list">
${rows}
      </ul>

      <p><a class="back-link" href="../index.html">← all posts</a></p>
`;
  return layout({
    title: `#${tag} — ${SITE.title}`,
    prefix: "../",
    description: `posts tagged #${tag}`,
    main,
  });
}

// ---- feed ---------------------------------------------------------------------

function renderFeed(posts) {
  const entries = posts
    .slice(0, 20)
    .map((p) => {
      const link = `${SITE.url}/posts/${p.slug}.html`;
      const summary = escapeHtml(
        p.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280)
      );
      return `  <entry>
    <title>${escapeHtml(p.title)}</title>
    <id>${link}</id>
    <link href="${link}"/>
    <updated>${p.date}T00:00:00Z</updated>
    <summary>${summary}</summary>
  </entry>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeHtml(SITE.title)}</title>
  <subtitle>${escapeHtml(SITE.intro)}</subtitle>
  <link href="${SITE.url}/"/>
  <link href="${SITE.url}/feed.xml" rel="self"/>
  <updated>${new Date().toISOString()}</updated>
${entries}
</feed>
`;
}

// ---- build ---------------------------------------------------------------------

function rimraf(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function build() {
  rimraf(OUT);
  fs.mkdirSync(path.join(OUT, "posts"), { recursive: true });

  const posts = loadPosts();
  fs.writeFileSync(path.join(OUT, "index.html"), renderHome(posts));
  for (const p of posts) {
    fs.writeFileSync(path.join(OUT, "posts", `${p.slug}.html`), renderPost(p, posts));
  }
  const about = renderAbout(posts);
  if (about) fs.writeFileSync(path.join(OUT, "about.html"), about);
  fs.writeFileSync(path.join(OUT, "404.html"), render404());
  fs.writeFileSync(path.join(OUT, "feed.xml"), renderFeed(posts));

  // tag archive pages: /tags/<slug>.html, one per tag used by any post
  const tagNames = [...new Set(posts.flatMap((p) => p.tags))].sort();
  if (tagNames.length) {
    fs.mkdirSync(path.join(OUT, "tags"), { recursive: true });
    for (const t of tagNames) {
      fs.writeFileSync(path.join(OUT, "tags", `${slugify(t)}.html`), renderTagPage(t, posts));
    }
  }

  // static assets: stylesheet is the source of truth in design/, images in assets/
  fs.copyFileSync(path.join(ROOT, "design", "style.css"), path.join(OUT, "style.css"));
  const img = path.join(ROOT, "assets", "img");
  if (fs.existsSync(img)) {
    fs.cpSync(img, path.join(OUT, "img"), { recursive: true });
  }

  const pages = posts.length + (about ? 1 : 0);
  console.log(
    `built ${pages} page(s) + ${tagNames.length} tag page(s) + 404 + feed + css -> ${path.relative(ROOT, OUT)}/`
  );
}

build();