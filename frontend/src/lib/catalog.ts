import type { Product } from "./types";
import { shot } from "./shoot";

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
  // SAMPLE trouser listings made from the shoot photos: replace names, prices and details with the real ones.
  {
    id: 1005,
    slug: "wide-leg-trouser-obsidian",
    name: "Wide-Leg Trouser",
    style: "STYLE 005",
    colour: "Obsidian",
    category: "trousers",
    edition: "core",
    tagline: "Made to move.",
    description: "Black wide-leg trousers with a white graphic printed down the leg. Wear them with the matching hoodie.",
    details: ["Wide-leg fit", "Printed leg graphic", "Drawcord waist"],
    price: 8500, // SAMPLE price: change in WordPress
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: shot("3340", "lg"), alt: "Black JINN wide-leg trousers with white printed graphic" },
      { src: shot("3306", "lg"), alt: "Model in black JINN trousers and hoodie" },
    ],
  },
  {
    id: 1006,
    slug: "wide-leg-trouser-grey",
    name: "Wide-Leg Trouser",
    style: "STYLE 006",
    colour: "Grey",
    category: "trousers",
    edition: "core",
    tagline: "Made to move.",
    description: "Grey wide-leg trousers with a script graphic printed down the leg.",
    details: ["Wide-leg fit", "Printed leg graphic", "Drawcord waist"],
    price: 8500, // SAMPLE price: change in WordPress
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: shot("3538", "lg"), alt: "Grey JINN wide-leg trousers with script print" },
      { src: shot("3540", "lg"), alt: "Grey JINN trousers worn with a black hoodie" },
    ],
  },
  {
    id: 1007,
    slug: "wide-leg-trouser-pink",
    name: "Wide-Leg Trouser",
    style: "STYLE 007",
    colour: "Pink",
    category: "trousers",
    edition: "core",
    tagline: "Made to move.",
    description: "Pink wide-leg trousers with a white graphic printed down the leg.",
    details: ["Wide-leg fit", "Printed leg graphic", "Drawcord waist"],
    price: 8500, // SAMPLE price: change in WordPress
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: shot("3549", "lg"), alt: "Pink JINN wide-leg trousers with printed graphic" },
      { src: shot("3564", "lg"), alt: "Model in pink JINN trousers and a camo jacket" },
    ],
  },
  {
    id: 1008,
    slug: "wide-leg-trouser-mint",
    name: "Wide-Leg Trouser",
    style: "STYLE 008",
    colour: "Mint",
    category: "trousers",
    edition: "core",
    tagline: "Made to move.",
    description: "Mint wide-leg trousers with a printed graphic down the leg and a drawcord waist.",
    details: ["Wide-leg fit", "Printed leg graphic", "Drawcord waist"],
    price: 8500, // SAMPLE price: change in WordPress
    currency: PKR,
    sizes: SIZES,
    inStock: true,
    images: [
      { src: shot("3547", "lg"), alt: "Mint JINN wide-leg trousers with printed graphic" },
      { src: shot("3545", "lg"), alt: "Model in mint JINN trousers and a pink sweatshirt" },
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
