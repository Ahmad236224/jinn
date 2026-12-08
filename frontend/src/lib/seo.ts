import type { Product } from "./types";

/**
 * Page titles, descriptions, share images and Google structured data.
 * Used in the browser (usePageMeta) and at build time (vite.config.ts writes one
 * HTML file per page so Google, WhatsApp, Instagram and Facebook see the right details,
 * plus sitemap.xml and robots.txt). Keep this file free of browser-only code.
 */
export type Meta = {
  title: string;
  description: string;
  image?: string;
  /** Keep this page out of Google (e.g. the "page not found" page). */
  noindex?: boolean;
  /** Structured data (schema.org) for this page. abs() turns a site path into a full address. */
  schema?: (abs: (path: string) => string) => object[];
};

export const SHARE_IMAGE = "/og/jinn-share.jpg";
const DEFAULT = "Premium menswear streetwear — heavyweight hoodies, printed trousers and limited Black Edition pieces. Cash on delivery across Pakistan.";

export const PAGES: Record<string, Meta> = {
  "/": { title: "JINN — Designed for presence", description: DEFAULT, schema: (abs) => siteSchema(abs) },
  "/shop": { title: "Shop all", description: "Heavyweight hoodies, printed trousers and gift sets from JINN. Free delivery over Rs. 10,000 and cash on delivery across Pakistan." },
  "/black-edition": {
    title: "Black Edition",
    description: "Limited, individually numbered pieces in deep matte black, delivered in a rigid presentation box.",
    image: "/images/shoot/dsc03533-lg.jpg",
  },
  "/lookbook": { title: "Lookbook — Collection 01", description: "Looks from the new JINN shoot: on the street, and after dark.", image: "/images/shoot/dsc03500-lg.jpg" },
  "/about": { title: "Our story", description: "JINN is premium menswear streetwear: bold in silhouette, restrained in execution." },
  "/contact": { title: "Contact us", description: "Questions about an order, sizing or Black Edition? Message JINN by form, phone or WhatsApp." },
  "/delivery": { title: "Delivery", description: "Delivery across Pakistan in 3–5 working days. Rs. 250 standard, free over Rs. 10,000. Cash on delivery." },
  "/returns": { title: "Returns & exchanges", description: "Unworn JINN pieces can be returned or exchanged for another size within 14 days of delivery." },
  "/privacy": { title: "Privacy policy", description: "What personal information JINN collects, why, and how we look after it." },
  "/terms": { title: "Terms & conditions", description: "The terms that apply when you use the JINN website and buy from us." },
};

export const NOT_FOUND: Meta = { title: "Page not found", description: DEFAULT, noindex: true };

/** Pages listed in sitemap.xml (pages marked noindex are left out). */
export const SITEMAP_PAGES = Object.keys(PAGES).filter((p) => !PAGES[p].noindex);

export function productMeta(p: Product): Meta {
  return {
    title: `${p.name} — ${p.colour}`,
    description: `Rs. ${p.price.toLocaleString("en-US")} · ${p.description}`,
    image: p.images[0]?.src,
    schema: (abs) => productSchema(p, abs),
  };
}

export const fullTitle = (t: string) => (t.startsWith("JINN") ? t : `${t} | JINN`);

/** Who JINN is and what the site is. */
export function siteSchema(abs: (path: string) => string): object[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": abs("/#org"),
      name: "JINN",
      url: abs("/"),
      logo: abs("/icon-512.png"),
      description: DEFAULT,
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: "JINN", url: abs("/"), publisher: { "@id": abs("/#org") } },
  ];
}

/** Product details Google can show in results: price, stock, returns, breadcrumb. */
export function productSchema(p: Product, abs: (path: string) => string): object[] {
  const url = abs(`/product/${p.slug}`);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `${p.name} — ${p.colour}`,
      description: p.description,
      image: p.images.map((i) => abs(i.src)),
      sku: p.style || String(p.id),
      color: p.colour,
      brand: { "@type": "Brand", name: "JINN" },
      offers: {
        "@type": "Offer",
        url,
        price: p.price,
        priceCurrency: p.currency.code,
        availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "PK",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14,
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
        { "@type": "ListItem", position: 2, name: "Shop", item: abs("/shop") },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
  ];
}
