---
title: why this blog is just a text pad
date: 2026-12-14
tags: [meta]
pinned: true
---

Every few years the internet convinces everyone that a blog needs to be a
*platform*: feeds, reactions, related posts, newsletter pop-ups, a dark
pattern newsletter bar that follows you around. This one doesn't. It's a text
pad. You open it, it reads like a document, you close it.

The whole site is one stylesheet and a handful of HTML files. No JavaScript
runs while you read. The only motion on this page is your scroll position.

## The rules

- One column, ~70 characters wide. Long lines are how you lose your place.
- One accent colour per theme. Everything else is ink on paper.
- Dark mode is whatever your OS already decided — not a toggle to sell you.
- Images only when they carry information. No hero banners.

## What that buys you

A page that loads before you finish thinking about loading it. That survives
in five years without a framework migration. That a screen reader and a
terminal-based browser can both handle without complaint.

```sh
$ du -sh site/
184K    site/
$ ls site/
about  feed.xml  index.html  posts  style.css
```

That's the entire deployment artifact. You could read the source of this
site during a commute on a kindle-sized screen and understand all of it.

> Simplicity is not a feature. It's the absence of features.

When I outgrow this — and maybe I won't — the migration path is obvious:
the content is plain `markdown` in a git repo, so any renderer can
pick it up. The pad stays portable even if the platform grows.