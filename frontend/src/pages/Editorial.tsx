import { Link } from "react-router-dom";
import { Newsletter, Reveal } from "../components/Chrome";
import { img } from "../lib/catalog";
import { money } from "../lib/store";
import { DELIVERY } from "../lib/wp";
import { TrustStrip } from "./Home";
import { usePageMeta } from "../lib/usePageMeta";
import { NOT_FOUND } from "../lib/seo";

const LOOKS = [
  ["hoodie-signature-lifestyle.jpg", "Signature Hoodie — Obsidian", "/shop?c=hoodies"],
  ["tee-white-lifestyle.jpg", "Essential Tee — White", "/shop?c=tees"],
  ["hoodie-back-print.jpg", "Back Print Hoodie — Obsidian", "/shop?c=hoodies"],
  ["tee-obsidian-front.jpg", "Essential Tee — Obsidian", "/shop?c=tees"],
  ["box-presentation.jpg", "Black Edition — Presentation Set", "/black-edition"],
  ["edge-tab-detail.jpg", "Detail — Edge brand tab", "/shop"],
];

export function Lookbook() {
  usePageMeta("/lookbook");
  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>Lookbook</span></nav>
      <header className="page-head">
        <h1 className="h2">Lookbook — Collection 01</h1>
        <p className="body">Shot in natural side-light against raw concrete. Tap any look to shop it.</p>
      </header>
      <div className="grid cols-3">
        {LOOKS.map(([src, d, to], i) => (
          <Reveal key={src} d={(i % 3) * 80}>
            <Link to={to} className="look">
              <img src={img(src)} alt={d} loading="lazy" />
              <span className="card-name">{d}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function About() {
  usePageMeta("/about");
  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>About</span></nav>
        <section className="quality section" style={{ paddingTop: 32 }}>
          <div>
            <p className="label muted">Our story</p>
            <h1 className="display" style={{ margin: "12px 0 20px" }}>Not louder. Sharper.</h1>
            <p className="body" style={{ maxWidth: "52ch" }}>
              JINN is premium menswear streetwear: bold in silhouette, restrained in execution. We make a small range of heavyweight essentials and release
              limited Black Edition capsules — designed with care, made to be worn every day.
            </p>
            <Link to="/shop" className="btn" style={{ marginTop: 28 }}>Shop the collection</Link>
          </div>
          <img src={img("tee-white-lifestyle.jpg")} alt="Model wearing the JINN Essential Tee in white" style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover" }} />
        </section>
      </div>

      <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
        <div className="values">
          {[
            ["Distinctive", "Expressive enough to be recognisable, never loud."],
            ["Considered", "Simple, precise construction with nothing unnecessary."],
            ["Everyday", "Premium streetwear built to be worn, washed and worn again."],
          ].map(([t, d], i) => (
            <Reveal key={t} d={i * 80} className="value">
              <p className="label muted">0{i + 1}</p>
              <h2 className="h3">{t}</h2>
              <p className="body">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <TrustStrip />

      <section className="wrap section" id="care" style={{ scrollMarginTop: "var(--header)" }}>
        <h2 className="h2" style={{ marginBottom: 32 }}>Delivery, returns &amp; sizing</h2>
        <div className="values">
          <div className="value">
            <h3 className="h3">Delivery</h3>
            <p className="body">Nationwide in 3–5 working days. {money(DELIVERY.fee)} standard delivery, free on orders over {money(DELIVERY.freeOver)}. Cash on delivery available.</p>
          </div>
          <div className="value">
            <h3 className="h3">Returns &amp; exchanges</h3>
            <p className="body">Unworn pieces with tags attached can be returned or exchanged within 14 days of delivery.</p>
          </div>
          <div className="value">
            <h3 className="h3">Sizing</h3>
            <p className="body">Relaxed fits in S–XXL. Every product page has a size guide with chest, length and shoulder measurements.</p>
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}

export function NotFound() {
  usePageMeta(NOT_FOUND);
  return (
    <section className="wrap section center">
      <p className="label muted">404</p>
      <h1 className="h2" style={{ margin: "12px 0 24px" }}>We couldn't find that page.</h1>
      <Link to="/shop" className="btn">Continue shopping</Link>
    </section>
  );
}
