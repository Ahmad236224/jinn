import { useEffect } from "react";
import { fullTitle, PAGES, SHARE_IMAGE, type Meta } from "./seo";

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

/** The page's address without tracking bits; keeps ?c= because each shop category is its own page. */
function canonicalUrl() {
  const c = new URLSearchParams(location.search).get("c");
  return location.origin + location.pathname + (c ? `?c=${encodeURIComponent(c)}` : "");
}

/**
 * Sets the tab title, description, share tags, canonical address, robots rule and
 * structured data for the current page. Pass a path from PAGES or a Meta object.
 */
export function usePageMeta(page: string | Meta | null | undefined) {
  const m = typeof page === "string" ? PAGES[page] : page;
  const title = m ? fullTitle(m.title) : "";
  const description = m?.description ?? "";
  const image = m?.image ?? SHARE_IMAGE;
  const noindex = !!m?.noindex;
  const schema = m?.schema ? JSON.stringify(m.schema((p) => new URL(p, location.origin).href)) : "";
  useEffect(() => {
    if (!title) return;
    const url = canonicalUrl();
    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, follow" : "index, follow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", new URL(image, location.origin).href);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setCanonical(url);
    let ld = document.getElementById("ld-page");
    if (schema) {
      if (!ld) {
        ld = document.createElement("script");
        ld.id = "ld-page";
        ld.setAttribute("type", "application/ld+json");
        document.head.appendChild(ld);
      }
      ld.textContent = schema;
    } else ld?.remove();
  }, [title, description, image, noindex, schema]);
}
