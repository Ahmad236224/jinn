/** Photos from the JINN shoot (public/images/shoot), in 640px (-sm) and 1400px (-lg) versions. */
export const shot = (id: string, size: "sm" | "lg" = "sm") => `${import.meta.env?.BASE_URL ?? "/"}images/shoot/dsc0${id}-${size}.jpg`;

/** Photos for the home page "As worn" section. */
export const ON_SET = [
  { id: "3500", alt: "Four models in black JINN hoodies and printed trousers" },
  { id: "3338", alt: "Model in a black JINN hoodie" },
  { id: "3591", alt: "Two models in pink and camo JINN pieces against a dark wall" },
  { id: "3420", alt: "Two models in matching black JINN hoodies and printed trousers" },
  { id: "3603", alt: "Two models in pastel JINN pieces under green light" },
];
