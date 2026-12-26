// Runs after "vite build". Writes every public page as a complete HTML file, so search engines and
// link previews can read it without running JavaScript. server/serveSite.ts serves the files and
// puts the real address in place of __SITE_URL__.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const client = path.join(import.meta.dirname, "..");
const build = path.join(client, "build");
const TITLE = "<title>CV Builder</title>";
const ROOT = '<div id="root"></div>';

// Fails the build when index.html no longer has the place this script fills in.
function swap(html, from, to) {
  if (!html.includes(from)) throw new Error(`client/index.html must contain ${from}`);
  return html.replace(from, () => to);
}

const shell = fs.readFileSync(path.join(build, "index.html"), "utf8");
const vite = await createServer({
  root: client,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { default: render } = await vite.ssrLoadModule("/src/site/render.tsx");
  const list = render().map(({ path: address, head, body }) => {
    const file = address === "/" ? "home.html" : `${address.slice(1).replaceAll("/", "-")}.html`;
    const html = swap(swap(shell, TITLE, head), ROOT, `<div id="root">${body}</div>`);
    fs.writeFileSync(path.join(build, file), html);
    return { path: address, file };
  });
  fs.writeFileSync(
    path.join(build, "app.html"),
    swap(shell, TITLE, `${TITLE}\n    <meta name="robots" content="noindex" />`)
  );
  // Last, because the server and "npm start" take this file as the sign of a complete build.
  fs.writeFileSync(path.join(build, "pages.json"), JSON.stringify(list));
  console.log(`Wrote ${list.length} public pages.`);
} finally {
  await vite.close();
}
