import { CATALOG as BASE } from "./catalog";
import { withShoot } from "./shoot";

const CATALOG = BASE.map(withShoot);
import type { CartLine, Category, Product } from "./types";

/**
 * WordPress / WooCommerce data layer.
 * Products come from the public WooCommerce Store API (no keys needed):
 *   GET {WP}/wp-json/wc/store/v1/products
 * Checkout hands the bag to WooCommerce through the jinn-headless plugin:
 *   GET {WP}/?jinn_cart=ID:QTY:SIZE,ID:QTY:SIZE  → fills the Woo cart → /checkout
 */
export const WP_URL = (import.meta.env.VITE_WP_URL as string | undefined)?.replace(/\/$/, "") || "";

type StoreProduct = {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  sku: string;
  is_in_stock: boolean;
  prices: { price: string; currency_code: string; currency_symbol: string; currency_minor_unit: number };
  images: { src: string; alt: string }[];
  categories: { slug: string; name: string }[];
  attributes: { name: string; terms: { name: string }[] }[];
  extensions?: { jinn?: { style?: string; colour?: string; tagline?: string; details?: string[]; run?: number | null; sizes?: string[] } };
};

const strip = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

function toProduct(p: StoreProduct): Product {
  const cats = p.categories.map((c) => c.slug);
  const jinn = p.extensions?.jinn ?? {};
  const attr = (n: string) => p.attributes.find((a) => a.name.toLowerCase() === n)?.terms.map((t) => t.name) ?? [];
  const category: Category = cats.includes("trousers") ? "trousers" : cats.includes("sets") ? "sets" : "hoodies";
  const minor = p.prices.currency_minor_unit ?? 0;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    style: jinn.style || p.sku || "",
    colour: jinn.colour || attr("colour")[0] || attr("color")[0] || "",
    category,
    edition: cats.includes("black-edition") ? "black" : "core",
    tagline: jinn.tagline || "",
    description: strip(p.short_description || p.description),
    details: jinn.details ?? [],
    price: Number(p.prices.price) / 10 ** minor,
    currency: { code: p.prices.currency_code, symbol: p.prices.currency_symbol },
    sizes: jinn.sizes?.length ? jinn.sizes : attr("size").length ? attr("size") : ["S", "M", "L", "XL", "XXL"],
    inStock: p.is_in_stock,
    images: p.images.map((i) => ({ src: i.src, alt: i.alt || p.name })),
    run: jinn.run ?? undefined,
  };
}

let cache: Promise<{ products: Product[]; source: "wordpress" | "local" }> | null = null;

export function loadProducts() {
  if (cache) return cache;
  cache = (async () => {
    if (!WP_URL) return { products: CATALOG, source: "local" as const };
    try {
      // no-cache: always check WordPress for the latest products (it sends no cache rules, so browsers keep old copies)
      const res = await fetch(`${WP_URL}/wp-json/wc/store/v1/products?per_page=100&orderby=menu_order&order=asc`, { cache: "no-cache" });
      if (!res.ok) throw new Error(String(res.status));
      const list = ((await res.json()) as StoreProduct[]).map(toProduct).map(withShoot);
      if (!list.length) throw new Error("empty");
      return { products: list, source: "wordpress" as const };
    } catch (err) {
      console.warn("[JINN] WordPress unreachable, using built-in catalogue.", err);
      return { products: CATALOG, source: "local" as const };
    }
  })();
  return cache;
}

/** WooCommerce My Account (login, orders, addresses). */
export const ACCOUNT_URL = WP_URL ? `${WP_URL}/my-account/` : "";

/** Mirrors the WooCommerce shipping zone created by the installer. */
export const DELIVERY = { fee: 250, freeOver: 10000 };

export function checkoutUrl(lines: Pick<CartLine, "productId" | "qty" | "size">[]) {
  if (!WP_URL) return null;
  const items = lines.map((l) => `${l.productId}:${l.qty}:${encodeURIComponent(l.size)}`).join(",");
  return `${WP_URL}/?jinn_cart=${items}`;
}

export type ContactMessage = { name: string; email: string; phone: string; order: string; topic: string; message: string; website: string };

/** "sent" when WordPress saved it; "preview" when no WordPress is connected (test site). */
export async function sendContact(msg: ContactMessage): Promise<"sent" | "preview"> {
  if (!WP_URL) return "preview";
  const res = await fetch(`${WP_URL}/wp-json/jinn/v1/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(err?.message || "Your message couldn't be sent. Please try again.");
  }
  return "sent";
}

export async function subscribe(email: string) {
  if (!WP_URL) return true;
  const res = await fetch(`${WP_URL}/wp-json/jinn/v1/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  return res.ok;
}
