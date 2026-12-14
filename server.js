#!/usr/bin/env node
// dumb static file server for site/ — no deps, no magic.
// serves 404.html for missing files so the sheet never breaks.

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.PORT) || 8642;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".xml": "application/atom+xml; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));

  // directory -> index.html
  if (url.pathname.endsWith("/")) file = path.join(file, "index.html");

  // containment: nothing outside site/
  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end("nope");
    return;
  }

  fs.readFile(file, (err, buf) => {
    if (err) {
      // try /index.html for clean URLs, then the 404 sheet
      const asDir = path.join(file, "index.html");
      return fs.readFile(asDir, (err2, buf2) => {
        if (err2) return serve404(req, res);
        res.writeHead(200, { "content-type": TYPES[".html"] }).end(buf2);
      });
    }
    const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "content-type": type, "cache-control": "no-cache" }).end(buf);
  });
});

// The 404 sheet carries an absolute <base> (for GitHub Pages, which serves it
// at arbitrary depths). Locally the site lives at /, so swap that base for a
// relative one that walks back to the root.
function serve404(req, res) {
  fs.readFile(path.join(ROOT, "404.html"), (err, buf) => {
    if (err) return res.writeHead(404).end("not found");
    const depth = req.url.split("?")[0].replace(/\/+$/, "").split("/").filter(Boolean).length;
    const html = buf
      .toString("utf8")
      .replace(/  <base href="[^"]*">\n/, "")
      .replace("<head>", `<head>\n  <base href="${"../".repeat(depth)}">`);
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(html);
  });
}

server.listen(PORT, () => {
  console.log(`serving ${ROOT} -> http://127.0.0.1:${PORT}/`);
});