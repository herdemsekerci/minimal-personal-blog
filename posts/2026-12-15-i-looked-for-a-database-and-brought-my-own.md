---
title: i looked for a database and brought my own
date: 2026-12-15
tags: [meta]
---

Every blog project starts with the same question: *where do the posts live?*
And every answer is some flavor of database. So I went looking for a database
for this blog — and after an afternoon of it, realized I had brought my own
without noticing. It's called a git repo.

## The problem

A blog needs storage. Posts, dates, tags, a pinned post, something to hold
drafts. The standard answers are a real database plus an admin panel, a
headless CMS, or a hosted platform that owns the rendering for you. All three
are fine. All three also add a runtime: something to host, something to
upgrade, something that can rot while you're not looking.

Then I wrote down what this blog actually needs:

- a handful of posts a month,
- tags, one pinned post, an RSS feed,
- drafts that aren't published yet.

That is not a data problem. That's a *file* problem wearing a data costume.

## The search

I looked at the usual candidates — sqlite, a postgres instance, a JSON store,
a CMS — and each one lost the same way: it adds a component that has to stay
alive forever. A database is a promise that *something* will still be running
in ten years, or your data needs an export ritual to survive.

Meanwhile the requirement list above was already fully satisfied by things I
have right now:

- **plain markdown files** in `posts/` — the storage format. Front matter
  (`title`, `date`, `tags`, `pinned`, `draft`) is the schema.
- **git** — the actual database. Content-addressed, versioned, diffable,
  backed up by GitHub, with blame telling me *why* a post changed.
- **a 435-line build script** — the query layer. Reads the files, sorts by
  date, groups by year, computes reading time, writes HTML.

The "database" took zero lines to set up because it was a directory I already
had. The schema is a folder naming convention. The migration path is `grep`.

## The tools, and why

- **Node, CommonJS, no framework.** The whole backend is one script I can
  read top to bottom in one sitting. No build chain, no plugin ecosystem, no
  dependency that can rename a core concept out from under me.
- **`marked` + `gray-matter`.** The only two dependencies. Parsing markdown
  and front matter is the one genuinely fiddly part, so I let someone else own
  it. Everything else is string templates — which is honest, because that's
  what HTML is.
- **GitHub Actions + GitHub Pages.** Deploy is `git push`. There is no server
  to patch, no panel to log into, nothing of mine running that can be down at
  3am.
- **`localStorage` for the theme.** One toggle, one key, zero cookies. The
  site has no other reading-time JS, and that toggle is the only candidate to
  ever join it.

The rule I applied to every choice: *if it can be deleted, it should be.* A
tool earns its place by removing more work than it adds. `marked` removes the
parser; git removes the backup script; Pages removes the server. A CMS would
have added a login.

## What went well

- **Speed.** The entire deploy artifact is 44K. Pages render before you finish
  thinking about rendering them.
- **The posting flow is just writing.** New idea → file in `posts/` → commit →
  push. No admin login, no WYSIWYG, no "share" button asking for an email.
- **Everything is inspectable.** The output is plain HTML files. You can read
  this site in a terminal over ssh and understand all of it.
- **Portability is structural, not aspirational.** The content never touches a
  proprietary format, so "what if this dies?" has a boring answer: open the
  files with anything.

## What went badly

Two bugs were genuinely mine, and both were about *trusting defaults I hadn't
read*:

1. **GitHub Pages serves the 404 page at any depth.** A request to
   `/tags/meta/whatever` returns `404.html` — but with relative asset paths,
   the browser then asks for `/tags/meta/style.css` and gets another 404. The
   fix is one absolute `<base>` tag in the 404 sheet. Small fix; the lesson
   was that a static host has opinions you didn't ask it for, and you should
   read them before assuming your file layout is the only one that matters.
2. **Two deployment truths.** For a while the site had both a `gh-pages`
   branch and a workflow deploying from `main`. Two sources of truth is one
   too many: they drift, and drift on a live site is indistinguishable from a
   bug. I deleted the branch and made `main` the only path.

And one non-bug failure worth naming: the first design pass was *too
interesting* — gradients, grain, a mood palette. It looked like effort. It
read like noise. The plain version shipped next, and reads better. "Boring"
turned out to be a feature I had to build on purpose.

## What I learned

- **"No database" is a design, not an absence.** Files + git + a small build
  script is a complete storage stack: schema, versioning, backup, and query
  (grep) included.
- **The best time to add a database is when grep stops being enough.** That
  hasn't happened yet, and the day it does, the content will still be plain
  text waiting for whatever replaces this.
- **Every managed convenience is someone else's runtime.** You trade control
  for their uptime. For a text pad, the trade is bad.
- **Simplicity compounds.** Fewer moving parts means fewer 3am failures,
  fewer migrations, fewer decisions to re-make every year.

The pad stays portable even if the platform grows. That's the whole point.