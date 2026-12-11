import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HeroSlider from "./HeroSlider";
import { shot } from "../lib/shoot";

/**
 * Home page hero, in a few styles to compare on the local preview.
 * The live site always shows LIVE_STYLE. Once a style is chosen, set LIVE_STYLE to it
 * and delete the others (and HeroPicker).
 */
export const HERO_STYLES = [
  { key: "slider", name: "Slider", note: "The old hero" },
  { key: "full", name: "Full photo", note: "Live now: photos wipe in turn" },
  { key: "triptych", name: "Three photos", note: "Three shots side by side" },
  { key: "type", name: "Big type", note: "Huge heading, photos in the words" },
  { key: "dark", name: "After dark", note: "Black, with layered night shots" },
] as const;
export type HeroStyle = (typeof HERO_STYLES)[number]["key"];

const LIVE_STYLE: HeroStyle = "full";
const KEY = "jinn-hero-preview";
const EVENT = "jinn-hero-change";

export function getHeroPreview(): HeroStyle {
  const v = localStorage.getItem(KEY);
  return HERO_STYLES.some((s) => s.key === v) ? (v as HeroStyle) : LIVE_STYLE;
}
export function setHeroPreview(v: HeroStyle) {
  localStorage.setItem(KEY, v);
  window.dispatchEvent(new Event(EVENT));
}

export default function Hero() {
  const [style, setStyle] = useState<HeroStyle>(() => (import.meta.env.DEV ? getHeroPreview() : LIVE_STYLE));
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const on = () => setStyle(getHeroPreview());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  if (style === "full") return <HeroFull />;
  if (style === "triptych") return <HeroTriptych />;
  if (style === "type") return <HeroType />;
  if (style === "dark") return <HeroDark />;
  return <HeroSlider />;
}

function Actions({ light }: { light?: boolean }) {
  return (
    <div className="actions">
      <Link to="/shop" className={`btn ${light ? "btn-light" : ""}`}>Shop the collection</Link>
      <Link to="/lookbook" className="btn btn-ghost">View lookbook</Link>
    </div>
  );
}

/** Photos that take turns behind the Full photo hero. */
const FULL_SLIDES = [
  { id: "3433", alt: "Two models in black JINN hoodies and printed trousers", pos: "50% 30%" },
  { id: "3500", alt: "Four models in black JINN hoodies and printed trousers", pos: "50% 40%" },
  { id: "3420", alt: "Two models in matching black JINN hoodies and printed trousers", pos: "50% 30%" },
  { id: "3532", alt: "Model in a black JINN hoodie under blue light", pos: "50% 30%" },
];
const FULL_DURATION = 5500;

/** 1. Full-width photos that wipe from one to the next, with the words over the bottom corner. */
function HeroFull() {
  const [{ idx, prev }, setState] = useState({ idx: 0, prev: -1 });
  const [paused, setPaused] = useState(false);
  const n = FULL_SLIDES.length;
  const go = (i: number) => setState((st) => (i === st.idx ? st : { idx: i, prev: st.idx }));
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go((idx + 1) % n), FULL_DURATION);
    return () => window.clearTimeout(t);
  }, [idx, paused, n]);
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <section className="hx hx-full" aria-roledescription="carousel" aria-label="New season photos">
      {FULL_SLIDES.map((s, i) => (
        <img
          key={s.id}
          className={i === idx ? "on" : i === prev ? "prev" : ""}
          src={shot(s.id, "lg")}
          srcSet={`${shot(s.id, "sm")} 1200w, ${shot(s.id, "lg")} 2200w, ${shot(s.id, "xl")} 3000w`}
          sizes="100vw"
          alt={s.alt}
          aria-hidden={i !== idx}
          style={{ objectPosition: s.pos }}
          loading={i === 0 ? "eager" : "lazy"}
          fetchPriority={i === 0 ? "high" : "auto"}
        />
      ))}
      {prev >= 0 && <span key={idx} className="hx-wipe" aria-hidden="true" />}
      <div className="hx-full-dots" role="tablist" aria-label="Choose photo">
        {FULL_SLIDES.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === idx}
            aria-label={`Photo ${i + 1} of ${n}`}
            className={i === idx ? "on" : ""}
            onClick={() => go(i)}
          >
            <span key={i === idx ? idx : undefined} style={{ animationDuration: `${FULL_DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} />
          </button>
        ))}
      </div>
      <div className="wrap hx-full-copy">
        <p className="label">New season · Collection 01</p>
        <h1 className="display">Designed for presence.</h1>
        <p className="body">Heavyweight hoodies and printed wide-leg trousers, made with precise detail.</p>
        <Actions light />
      </div>
    </section>
  );
}

/** 2. Three tall photos side by side, heading across the bottom. */
function HeroTriptych() {
  const pics = [
    { id: "3344", alt: "Model in a black JINN hoodie", pos: "50% 20%" },
    { id: "3500", alt: "Four models in black JINN hoodies and printed trousers", pos: "50% 35%" },
    { id: "3363", alt: "Back of a black JINN hoodie with script print", pos: "50% 20%" },
  ];
  return (
    <section className="hx hx-tri">
      <div className="hx-tri-pics">
        {pics.map((p, i) => (
          <img key={p.id} src={shot(p.id, "lg")} alt={p.alt} style={{ objectPosition: p.pos }} fetchPriority={i === 1 ? "high" : "auto"} />
        ))}
      </div>
      <div className="wrap hx-tri-copy">
        <p className="label">Collection 01</p>
        <h1 className="display">Designed for presence.</h1>
        <Actions light />
      </div>
    </section>
  );
}

/** 3. A very large heading with small photos set into the lines. */
function HeroType() {
  return (
    <section className="hx hx-type">
      <div className="wrap">
        <p className="label muted">New season · Collection 01</p>
        <h1 className="hx-type-title">
          <span>
            Designed <img src={shot("3344")} alt="" className="hx-pill" style={{ objectPosition: "50% 22%" }} />
          </span>
          <span>
            <img src={shot("3363")} alt="" className="hx-pill" style={{ objectPosition: "50% 22%" }} /> for presence.
          </span>
        </h1>
        <div className="hx-type-foot">
          <p className="body">Heavyweight hoodies and printed wide-leg trousers, made with precise detail. Made to move with confidence.</p>
          <Actions />
        </div>
      </div>
    </section>
  );
}

/** 4. Black background, a big night shot with a smaller one laid over it. */
function HeroDark() {
  return (
    <section className="hx hx-dark">
      <div className="wrap hx-dark-in">
        <div className="hx-dark-copy">
          <p className="label seal">The new shoot</p>
          <h1 className="display">After dark.</h1>
          <p className="body">Black hoodies and printed trousers, from the street to the night.</p>
          <Actions light />
        </div>
        <div className="hx-dark-media">
          <img className="hx-dark-big" src={shot("3532", "lg")} alt="Model in a black JINN hoodie under blue light" fetchPriority="high" />
          <img className="hx-dark-small" src={shot("3591")} alt="Two models in pink and camo JINN pieces against a dark wall" />
        </div>
      </div>
    </section>
  );
}
