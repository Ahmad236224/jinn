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

/** Sets the tab title and description for the current page. Pass a path from PAGES or a Meta object. */
export function usePageMeta(page: string | Meta | null | undefined) {
  const m = typeof page === "string" ? PAGES[page] : page;
  const title = m ? fullTitle(m.title) : "";
  const description = m?.description ?? "";
  const image = m?.image ?? SHARE_IMAGE;
  useEffect(() => {
    if (!title) return;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", location.href);
    setMeta("property", "og:image", new URL(image, location.origin).href);
  }, [title, description, image]);
}
