import type { Product } from "./types";

/**
 * Page titles, descriptions and share images.
 * Used in the browser (usePageMeta) and at build time (vite.config.ts writes one
 * HTML file per page so WhatsApp, Instagram and Facebook show the right preview).
 * Keep this file free of browser-only code.
 */
export type Meta = { title: string; description: string; image?: string };

export const SHARE_IMAGE = "/og/jinn-share.jpg";
const DEFAULT = "Premium menswear streetwear — heavyweight tees, hoodies and limited Black Edition pieces. Cash on delivery across Pakistan.";

export const PAGES: Record<string, Meta> = {
  "/": { title: "JINN — Designed for presence", description: DEFAULT },
  "/shop": { title: "Shop all", description: "Heavyweight tees, hoodies and gift sets from JINN. Free delivery over Rs. 10,000 and cash on delivery across Pakistan." },
  "/black-edition": {
    title: "Black Edition",
    description: "Limited, individually numbered pieces in deep matte black, delivered in a rigid presentation box.",
    image: "/images/hoodie-back-print.jpg",
  },
  "/lookbook": { title: "Lookbook — Collection 01", description: "JINN Collection 01, shot in natural side-light. Tap any look to shop it.", image: "/images/tee-white-lifestyle.jpg" },
  "/about": { title: "Our story", description: "JINN is premium menswear streetwear: bold in silhouette, restrained in execution." },
  "/contact": { title: "Contact us", description: "Questions about an order, sizing or Black Edition? Message JINN by form, phone or WhatsApp." },
  "/delivery": { title: "Delivery", description: "Delivery across Pakistan in 3–5 working days. Rs. 250 standard, free over Rs. 10,000. Cash on delivery." },
  "/returns": { title: "Returns & exchanges", description: "Unworn JINN pieces can be returned or exchanged for another size within 14 days of delivery." },
  "/privacy": { title: "Privacy policy", description: "What personal information JINN collects, why, and how we look after it." },
  "/terms": { title: "Terms & conditions", description: "The terms that apply when you use the JINN website and buy from us." },
};

export const NOT_FOUND: Meta = { title: "Page not found", description: DEFAULT };

export function productMeta(p: Product): Meta {
  return {
    title: `${p.name} — ${p.colour}`,
    description: `Rs. ${p.price.toLocaleString("en-US")} · ${p.description}`,
    image: p.images[0]?.src,
  };
}

export const fullTitle = (t: string) => (t.startsWith("JINN") ? t : `${t} | JINN`);
