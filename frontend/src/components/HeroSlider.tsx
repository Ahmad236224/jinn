import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowIcon } from "./Icons";
import { img } from "../lib/catalog";
import { money, useCatalog } from "../lib/store";

type Slide = {
  eyebrow: string;
  title: string;
  body: string;
  cta: { to: string; label: string };
  alt?: { to: string; label: string };
  images: { src: string; alt: string; pos?: string }[];
  dark?: boolean;
};

const DURATION = 6500;

export default function HeroSlider() {
  const { products } = useCatalog();
  const teeFrom = Math.min(...products.filter((p) => p.category === "tees" && p.edition === "core").map((p) => p.price), Infinity);

  const slides: Slide[] = [
    {
      eyebrow: "New season · Collection 01",
      title: "Designed for presence.",
      body: "Heavyweight tees and hoodies with considered silhouettes and precise detail. Made to move with confidence.",
      cta: { to: "/shop", label: "Shop the collection" },
      alt: { to: "/lookbook", label: "View lookbook" },
      images: [{ src: img("storefront-hero.jpg"), alt: "Model wearing the JINN Signature Hoodie in obsidian", pos: "62% 25%" }],
    },
    {
      eyebrow: "The Essential Tee · 240 GSM",
      title: "Everyday by design.",
      body: `Oversized heavyweight tees in white and obsidian, cut with a dropped shoulder and a clean drape.${Number.isFinite(teeFrom) ? ` From ${money(teeFrom)}.` : ""}`,
      cta: { to: "/shop?c=tees", label: "Shop tees" },
      alt: { to: "/shop?c=hoodies", label: "Shop hoodies" },
      images: [
        { src: img("tee-white-lifestyle.jpg"), alt: "Model wearing the Essential Tee in white", pos: "50% 30%" },
        { src: img("tee-obsidian-front.jpg"), alt: "Essential Tee in obsidian on a form", pos: "50% 40%" },
      ],
    },
    {
      eyebrow: "Black Edition · Capsule 01",
      title: "Every detail has purpose.",
      body: "Limited, individually numbered pieces in deep matte black — delivered in a rigid presentation box.",
      cta: { to: "/black-edition", label: "Explore Black Edition" },
      images: [
        { src: img("hoodie-back-print.jpg"), alt: "Back of the Black Edition hoodie", pos: "50% 35%" },
        { src: img("box-presentation.jpg"), alt: "Black Edition presentation box", pos: "50% 50%" },
      ],
      dark: true,
    },
  ];

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar
  const reduce = useRef(typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const n = slides.length;

  const go = useCallback((i: number) => {
    setIdx(((i % n) + n) % n);
    setTick((t) => t + 1);
  }, [n]);

  useEffect(() => {
    if (paused || reduce.current) return;
    const t = window.setTimeout(() => go(idx + 1), DURATION);
    return () => window.clearTimeout(t);
  }, [idx, paused, go, tick]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Swipe on touch screens
  const startX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") startX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      className="slider"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(idx + 1);
        if (e.key === "ArrowLeft") go(idx - 1);
      }}
    >
      <div className="slides">
        {slides.map((s, i) => {
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div
              key={s.title}
              className={`slide ${i === idx ? "on" : ""} ${s.dark ? "dark" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== idx}
            >
              <div className="slide-copy">
                <p className={`label ${s.dark ? "seal" : "muted"}`}>{s.eyebrow}</p>
                <Title className="display">{s.title}</Title>
                <p className="body">{s.body}</p>
                <div className="actions">
                  <Link to={s.cta.to} className={`btn ${s.dark ? "btn-light" : ""}`} tabIndex={i === idx ? 0 : -1}>
                    {s.cta.label}
                  </Link>
                  {s.alt && (
                    <Link to={s.alt.to} className="btn btn-ghost" tabIndex={i === idx ? 0 : -1}>
                      {s.alt.label}
                    </Link>
                  )}
                </div>
              </div>
              <div className={`slide-media n${s.images.length}`}>
                {s.images.map((im, k) => (
                  <div className="slide-img" key={im.src}>
                    <img
                      src={im.src}
                      alt={im.alt}
                      style={{ objectPosition: im.pos }}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 && k === 0 ? "high" : "auto"}
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`slider-ui ${slides[idx].dark ? "dark" : ""}`}>
        <div className="wrap slider-ui-in">
          <div className="dots" role="tablist" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={s.title}
                role="tab"
                aria-selected={i === idx}
                aria-label={`Slide ${i + 1}: ${s.title}`}
                className={`dot ${i === idx ? "on" : ""}`}
                onClick={() => go(i)}
              >
                <span key={i === idx ? tick : undefined} className={`dot-fill ${i === idx && !paused && !reduce.current ? "run" : ""}`} style={{ animationDuration: `${DURATION}ms` }} />
              </button>
            ))}
          </div>
          <span className="slide-count">
            {String(idx + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <div className="arrows">
            <button className="arrow" onClick={() => go(idx - 1)} aria-label="Previous slide">
              <ArrowIcon style={{ transform: "rotate(180deg)" }} />
            </button>
            <button className="arrow" onClick={() => go(idx + 1)} aria-label="Next slide">
              <ArrowIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
