/**
 * Photos from the JINN shoot (public/images/shoot). Each file has a small (-sm, 1200px)
 * and a large (-lg, 2200px) version; the home hero photos also have -xl (3000px).
 */
export const shot = (id: string, size: "sm" | "lg" | "xl" = "sm") => `${import.meta.env?.BASE_URL ?? "/"}images/shoot/dsc0${id}-${size}.jpg`;

/** For a shoot photo address: both sizes, so the browser loads the small one on phones and the large one on big screens. */
export function shotSrcSet(src: string | undefined) {
  if (!src || !/\/images\/shoot\/.+-(sm|lg)\.jpg$/.test(src)) return undefined;
  const base = src.replace(/-(sm|lg)\.jpg$/, "");
  return `${base}-sm.jpg 1200w, ${base}-lg.jpg 2200w`;
}

/** Group and detail shots for the home page "As worn" section. */
export const ON_SET = [
  { id: "3500", alt: "Four models in black JINN hoodies and printed trousers" },
  { id: "3338", alt: "Model in a black JINN hoodie" },
  { id: "3591", alt: "Two models in pink and camo JINN pieces against a dark wall" },
  { id: "3420", alt: "Two models in matching black JINN hoodies and printed trousers" },
  { id: "3603", alt: "Two models in pastel JINN pieces under green light" },
  { id: "3380", alt: "Two models in black JINN sets, one seated" },
  { id: "3433", alt: "Two models side by side in black JINN sets" },
  { id: "3340", alt: "Close-up of the printed wide-leg trousers" },
];

/**
 * Stand-in photos for hoodie and trouser products until real product photos arrive.
 * Delete an entry (or this whole map) once the product has its own photos in WordPress.
 */
const PRODUCT_SHOTS: Record<string, [string, string][]> = {
  "signature-hoodie-obsidian": [["3338", "Model in a black JINN hoodie"], ["3344", "Black JINN hoodie, front"]],
  "back-print-hoodie-obsidian": [["3351", "Black JINN hoodie with white back print"], ["3377", "Back print on a black JINN hoodie"]],
  "black-edition-hoodie-no-01": [["3533", "Black JINN hoodie after dark"], ["3535", "Black JINN hoodie, close"]],
  "wide-leg-trouser-obsidian": [["3340", "Black JINN wide-leg trousers with white printed graphic"], ["3306", "Model in black JINN trousers and hoodie"]],
  "wide-leg-trouser-grey": [["3538", "Grey JINN wide-leg trousers with script print"], ["3540", "Grey JINN trousers worn with a black hoodie"]],
  "wide-leg-trouser-pink": [["3549", "Pink JINN wide-leg trousers with printed graphic"], ["3564", "Model in pink JINN trousers and a camo jacket"]],
  "wide-leg-trouser-mint": [["3547", "Mint JINN wide-leg trousers with printed graphic"], ["3545", "Model in mint JINN trousers and a pink sweatshirt"]],
};
// WordPress gives the Black Edition hoodie a longer address; use the same photos there.
PRODUCT_SHOTS["black-edition-hoodie-obsidian-silver-be-001"] = PRODUCT_SHOTS["black-edition-hoodie-no-01"];

export function withShoot<T extends { slug: string; images: { src: string; alt: string }[] }>(p: T): T {
  const s = PRODUCT_SHOTS[p.slug];
  return s ? { ...p, images: s.map(([id, alt]) => ({ src: shot(id, "lg"), alt })) } : p;
}
