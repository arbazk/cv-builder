import fs from "node:fs";
import path from "node:path";
import express, { type Express } from "express";

// Pages that exist only inside the app. They are private or personal, so search engines skip them.
const APP_PAGES = /^\/(login|register|dashboard|settings|edit\/[^/]+|cv\/[^/]+|checkout\/test\/[^/]+)\/?$/;

// Serves what "npm run build" made in client/. Public pages are complete HTML files, so search
// engines can read them without running the app. Everything else gets the empty app page.
export default function serveSite(app: Express, folder: string, siteUrl: string) {
  if (!fs.existsSync(path.join(folder, "pages.json"))) return;

  // The build does not know the final address, so it is filled in here, once.
  const read = (file: string) =>
    fs.readFileSync(path.join(folder, file), "utf8").replaceAll("__SITE_URL__", siteUrl);
  const list: { path: string; file: string }[] = JSON.parse(read("pages.json"));
  const pages = new Map(list.map((page) => [page.path, read(page.file)]));
  const appPage = read("app.html");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.keys()].map((page) => `  <url><loc>${siteUrl}${page}</loc></url>`).join("\n")}
</urlset>
`;

  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").send(`User-agent: *\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  });
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml").send(sitemap);
  });

  app.get("*", (req, res, next) => {
    if (pages.has(req.path)) return res.type("html").send(pages.get(req.path));
    // One address per page, so search engines do not see two copies.
    const short = req.path.replace(/\/+$/, "");
    if (short !== req.path && pages.has(short)) return res.redirect(301, short);
    next();
  });

  // File names in assets/ change with their content, so browsers may keep them for good.
  app.use(
    "/assets",
    express.static(path.join(folder, "assets"), { immutable: true, maxAge: "1y", fallthrough: false })
  );
  app.use(express.static(folder, { index: false, redirect: false }));
  app.get("*", (req, res) => {
    res.set("X-Robots-Tag", "noindex");
    res.status(APP_PAGES.test(req.path) ? 200 : 404).type("html").send(appPage);
  });
}
