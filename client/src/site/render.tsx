import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "../App";
import pages, { type Page } from "./pages";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// What a page needs in its <head> for search engines and for previews of links to it.
function headOf({ path, title, description, data = [] }: Page) {
  const address = `__SITE_URL__${path}`;
  const named = { description, "twitter:card": "summary_large_image" };
  const properties = {
    "og:type": "website",
    "og:site_name": "CV Builder",
    "og:title": title,
    "og:description": description,
    "og:url": address,
    "og:image": "__SITE_URL__/share-image.png",
  };
  const metas = (key: string, values: Record<string, string>) =>
    Object.entries(values).map(([name, content]) => `<meta ${key}="${name}" content="${escape(content)}" />`);
  return [
    `<title>${escape(title)}</title>`,
    `<link rel="canonical" href="${address}" />`,
    ...metas("name", named),
    ...metas("property", properties),
    ...data.map((item) => {
      const json = JSON.stringify({ "@context": "https://schema.org", ...item }).replace(/</g, "\\u003c");
      return `<script type="application/ld+json">${json}</script>`;
    }),
  ].join("\n    ");
}

// Used by scripts/prerender.js. It renders the same App as the browser, so React can take over.
const render = () =>
  pages.map((page) => ({
    path: page.path,
    head: headOf(page),
    body: renderToString(
      <StaticRouter location={page.path}>
        <App />
      </StaticRouter>
    ),
  }));

export default render;
