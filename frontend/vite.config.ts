import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { CATALOG as BASE } from "./src/lib/catalog";
import { withShoot } from "./src/lib/shoot";
import { fullTitle, PAGES, productMeta, SHARE_IMAGE, SITEMAP_PAGES, type Meta } from "./src/lib/seo";

const CATALOG = BASE.map(withShoot);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Share previews. WhatsApp, Instagram and Facebook don't run JavaScript, so after the
 * build we write one HTML file per page (shop.html, product/<slug>.html …) with that
 * page's title, description, picture, canonical address and Google structured data.
 * Vercel serves them via "cleanUrls". It also writes sitemap.xml and robots.txt.
 * The site address comes from VITE_SITE_URL, or Vercel's own production URL.
 */
function sharePreviews(): Plugin {
  let outDir = "dist";
  let base = "/";
  return {
    name: "jinn-share-previews",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
      base = c.base;
    },
    closeBundle() {
      const env = process.env;
      const host = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
      const site = (env.VITE_SITE_URL || (host ? `https://${host}` : "")).replace(/\/$/, "");
      const prefix = site + base.replace(/\/$/, "");
      const abs = (u: string) => (/^https?:\/\//.test(u) ? u : prefix + (u.startsWith("/") ? u : `/${u}`));
      const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      if (!html.includes("<!-- seo:start -->")) throw new Error("index.html is missing the <!-- seo:start --> block");

      const write = (route: string, m: Meta, type = "website") => {
        const image = m.image ?? SHARE_IMAGE;
        const title = esc(fullTitle(m.title));
        const description = esc(m.description);
        const tags = [
          `<title>${title}</title>`,
          `<meta name="description" content="${description}" />`,
          `<meta property="og:type" content="${type}" />`,
          `<meta property="og:site_name" content="JINN" />`,
          `<meta property="og:title" content="${title}" />`,
          `<meta property="og:description" content="${description}" />`,
          `<meta property="og:image" content="${esc(abs(image))}" />`,
          ...(image === SHARE_IMAGE ? [`<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`] : []),
          ...(site ? [`<meta property="og:url" content="${esc(abs(route))}" />`, `<link rel="canonical" href="${esc(abs(route))}" />`] : []),
          `<meta property="og:locale" content="en_PK" />`,
          `<meta name="robots" content="${m.noindex ? "noindex, follow" : "index, follow"}" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${title}" />`,
          `<meta name="twitter:description" content="${description}" />`,
          ...(m.schema && site ? [`<script type="application/ld+json" id="ld-page">${JSON.stringify(m.schema(abs)).replace(/</g, "\\u003c")}</script>`] : []),
        ].join("\n    ");
        const out = html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n    ${tags}\n    <!-- seo:end -->`);
        const file = path.join(outDir, route === "/" ? "index.html" : `${route.slice(1)}.html`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, out);
      };

      for (const [route, m] of Object.entries(PAGES)) write(route, m);
      for (const p of CATALOG) write(`/product/${p.slug}`, productMeta(p), "product");

      // robots.txt and sitemap.xml for Google (the sitemap needs the full site address)
      const routes = [...SITEMAP_PAGES, ...CATALOG.map((p) => `/product/${p.slug}`)];
      const today = new Date().toISOString().slice(0, 10);
      if (site) {
        const urls = routes.map((r) => `  <url><loc>${esc(abs(r))}</loc><lastmod>${today}</lastmod></url>`).join("\n");
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      }
      fs.writeFileSync(path.join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${abs("/sitemap.xml")}\n` : ""}`);
      console.log(`share previews: ${Object.keys(PAGES).length + CATALOG.length} pages${site ? ` for ${site}` : " (no site address set — images use relative links)"}`);
    },
  };
}

// When the build is served from WordPress (e.g. /jinn/frontend/dist), set
// VITE_BASE in .env so asset URLs resolve. Defaults to root for `npm run dev`.
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react(), sharePreviews()],
  server: { port: 5173 },
});
