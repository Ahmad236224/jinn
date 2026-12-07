import type { Product } from "./types";

/**
 * Built-in catalogue. Used when VITE_WP_URL is not set or WordPress is unreachable,
 * and mirrored by the jinn-headless plugin's "Seed products" action so both match.
 * Photos are the concept mockups from the brand guidelines — replace with approved
 * product photography before launch (guideline p.29).
 */
// `?.` keeps this file usable at build time too (vite.config.ts reads the catalogue for share previews).
export const img = (file: string) => `${import.meta.env?.BASE_URL ?? "/"}images/${file}`;

const PKR = { code: "PKR", symbol: "Rs." };
const SIZES = ["S", "M", "L", "XL", "XXL"];

export const CATALOG: Product[] = [
  {
    id: 1001,
    slug: "essential-tee-white",
    name: "Essential Tee",
    style: "STYLE 001",
    colour: "White",
    category: "tees",
    edition: "core",
    tagline: "Everyday by design.",
    description:
      "A heavyweight oversized tee cut with a dropped shoulder and a clean, structured drape. Small chest wordmark in obsidian.",
    details: ["240 GSM combed cotton jersey", "Oversized fit, dropped shoulder", "Ribbed crew neck", "Woven JINN neck label"],
    price: 6500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: img("tee-white-lifestyle.jpg"), alt: "Model wearing the JINN Essential Tee in white" },
      { src: img("label-woven-white.jpg"), alt: "Woven JINN neck label" },
    ],
  },
  {
    id: 1002,
    slug: "essential-tee-obsidian",
    name: "Essential Tee",
    style: "STYLE 002",
    colour: "Obsidian",
    category: "tees",
    edition: "core",
    tagline: "Craft. Cut. Intentional form.",
    description:
      "The Essential Tee in obsidian. Centre-front wordmark printed in white, placed and scaled to the brand standard.",
    details: ["240 GSM combed cotton jersey", "Oversized fit", "Centre-front print, 250 mm", "Pre-washed for minimal shrinkage"],
    price: 6500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: img("tee-obsidian-front.jpg"), alt: "JINN Essential Tee in obsidian on a form" },
      { src: img("hang-tag-black.jpg"), alt: "Matte black JINN hang tag" },
    ],
  },
  {
    id: 1003,
    slug: "signature-hoodie-obsidian",
    name: "Signature Hoodie",
    style: "STYLE 003",
    colour: "Obsidian",
    category: "hoodies",
    edition: "core",
    tagline: "Designed for presence.",
    description:
      "Brushed-back heavyweight fleece with a structured hood and silver-tipped drawcords. Small chest wordmark, 80 mm.",
    details: ["420 GSM brushed fleece", "Double-layer hood", "Metal-tipped drawcords", "Kangaroo pocket, ribbed cuffs"],
    price: 12500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: img("hoodie-signature-lifestyle.jpg"), alt: "Model wearing the JINN Signature Hoodie" },
      { src: img("edge-tab-detail.jpg"), alt: "Edge brand tab on obsidian fleece" },
    ],
  },
  {
    id: 1004,
    slug: "back-print-hoodie-obsidian",
    name: "Back Print Hoodie",
    style: "STYLE 004",
    colour: "Obsidian",
    category: "hoodies",
    edition: "core",
    tagline: "The detail matters.",
    description:
      "Our heaviest fleece, finished with a full back wordmark placed below the hood. Quiet from the front, unmistakable from behind.",
    details: ["420 GSM brushed fleece", "Back print, 280 mm", "Relaxed fit", "Tonal stitching throughout"],
    price: 13500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: img("hoodie-back-print.jpg"), alt: "Back view of the JINN Back Print Hoodie" },
      { src: img("hang-tag-black.jpg"), alt: "Matte black JINN hang tag" },
    ],
  },
  {
    id: 2001,
    slug: "black-edition-hoodie-no-01",
    name: "Black Edition Hoodie",
    style: "BE / 001",
    colour: "Obsidian / Silver",
    category: "hoodies",
    edition: "black",
    tagline: "Every detail has purpose.",
    description:
      "The capsule piece. Deep matte fleece, tonal stitching and a silver-foil back mark. Numbered and presented in the rigid Black Edition box.",
    details: ["480 GSM loopback fleece", "Silver-foil back mark", "Numbered edition card", "Rigid gift box with silver seal"],
    price: 18500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    run: 150,
    images: [
      { src: img("hoodie-back-print.jpg"), alt: "Black Edition hoodie, back view" },
      { src: img("box-black.jpg"), alt: "Matte black Black Edition box with silver seal" },
    ],
  },
  {
    id: 2002,
    slug: "black-edition-tee-no-02",
    name: "Black Edition Tee",
    style: "BE / 002",
    colour: "Obsidian",
    category: "tees",
    edition: "black",
    tagline: "Not louder. Sharper.",
    description:
      "Mercerised heavyweight jersey with a high-density white wordmark. Tonal neck tape and an individually numbered hang tag.",
    details: ["260 GSM mercerised cotton", "High-density print", "Numbered hang tag", "Tissue-wrapped in edition box"],
    price: 9500,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    run: 200,
    images: [
      { src: img("tee-obsidian-front.jpg"), alt: "Black Edition tee on a form" },
      { src: img("hang-tag-black.jpg"), alt: "Black Edition numbered hang tag" },
    ],
  },
  {
    id: 2003,
    slug: "black-edition-presentation-set",
    name: "Presentation Set",
    style: "BE / 003",
    colour: "Obsidian / White",
    category: "sets",
    edition: "black",
    tagline: "The art of presence.",
    description:
      "One Black Edition tee and one Essential Tee in white, tissue-wrapped in the rigid presentation box with hang tag and edition card.",
    details: ["Two tees, sizes chosen together", "Rigid matte box, silver seal", "Edition shopping bag", "Numbered edition card"],
    price: 24000,
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    run: 100,
    images: [
      { src: img("box-presentation.jpg"), alt: "Open Black Edition presentation box with tee and hang tag" },
      { src: img("bag-black.jpg"), alt: "Black Edition shopping bag" },
    ],
  },
];
