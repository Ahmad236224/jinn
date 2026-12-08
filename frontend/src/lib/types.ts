export type Edition = "core" | "black";
export type Category = "trousers" | "hoodies" | "sets";

export type ProductImage = { src: string; alt: string };

export type Product = {
  id: number;
  slug: string;
  name: string;
  /** e.g. "STYLE 001" — shown as label metadata, per guideline p.21 */
  style: string;
  colour: string;
  category: Category;
  edition: Edition;
  tagline: string;
  description: string;
  details: string[];
  price: number;
  currency: { code: string; symbol: string };
  sizes: string[];
  inStock: boolean;
  images: ProductImage[];
  /** Black Edition numbered run, e.g. { of: 150 } */
  run?: number;
};

export type CartLine = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  image: string;
  edition: Edition;
};
