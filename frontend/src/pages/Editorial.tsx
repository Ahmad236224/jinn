import { Link } from "react-router-dom";
import { Newsletter, Reveal } from "../components/Chrome";
import { shot } from "../lib/shoot";
import { money } from "../lib/store";
import { DELIVERY } from "../lib/wp";
import { TrustStrip } from "./Home";
import { usePageMeta } from "../lib/usePageMeta";
import { NOT_FOUND } from "../lib/seo";

/** Lookbook photos from the shoot: [photo id, caption, link]. */
const H = "/shop?c=hoodies";
const LOOKS = [
  ["3500", "Black hoodies, printed trousers", H],
  ["3344", "Black hoodie", H],
  ["3351", "Hoodie, white back print", H],
  ["3272", "Black hoodie, wide-leg trousers", H],
  ["3363", "Hoodie, script back print", H],
  ["3370", "Black hoodie", H],
  ["3420", "Matching black sets", H],
  ["3338", "Black hoodie", H],
  ["3377", "Back print", H],
  ["3423", "Matching black sets", H],
  ["3306", "Black hoodie, printed trousers", H],
  ["3357", "Black hoodie", H],
  ["3456", "Front and back", H],
  ["3382", "Black sets", H],
  ["3334", "Black hoodie, printed trousers", H],
  ["3497", "Black hoodie, printed trousers", H],
  ["3532", "After dark", H],
  ["3535", "After dark", H],
  ["3538", "Grey printed trousers", "/shop?c=trousers"],
  ["3545", "Pink sweatshirt, mint trousers", "/shop?c=trousers"],
  ["3564", "Camo jacket, pink trousers", "/shop?c=trousers"],
  ["3549", "Pink printed trousers", "/shop?c=trousers"],
  ["3591", "Pink and camo", "/shop"],
  ["3603", "Pastels under green light", "/shop"],
];

export function Lookbook() {
  usePageMeta("/lookbook");
  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>Lookbook</span></nav>
      <header className="page-head">
        <h1 className="h2">Lookbook — Collection 01</h1>
        <p className="body">From the new shoot: on the street, and after dark. Tap any look to shop.</p>
      </header>
      <div className="grid cols-3">
        {LOOKS.map(([src, d, to], i) => (
          <Reveal key={src} d={(i % 3) * 80}>
            <Link to={to} className="look">
              <img src={shot(src)} alt={d} loading="lazy" />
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
          <img src={shot("3380", "lg")} alt="Two models in black JINN sets, one seated" style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", objectPosition: "50% 35%" }} />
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
