import { useState } from "react";
import { Link } from "react-router-dom";
import HeroSlider from "../components/HeroSlider";
import { Newsletter, ProductCard, Reveal } from "../components/Chrome";
import { ArrowIcon, CashIcon, ReturnIcon, ShieldIcon, TruckIcon } from "../components/Icons";
import { img } from "../lib/catalog";
import { money, useCatalog } from "../lib/store";
import { DELIVERY } from "../lib/wp";
import type { Product } from "../lib/types";
import { usePageMeta } from "../lib/usePageMeta";

export function TrustStrip() {
  const items = [
    { icon: <TruckIcon />, t: "Free delivery", d: `On orders over ${money(DELIVERY.freeOver)}` },
    { icon: <CashIcon />, t: "Cash on delivery", d: "Pay when it arrives" },
    { icon: <ReturnIcon />, t: "14-day returns", d: "Easy size exchanges" },
    { icon: <ShieldIcon />, t: "Premium fabrics", d: "240–480 GSM cotton" },
  ];
  return (
    <section className="trust" aria-label="Why shop with JINN">
      <div className="wrap trust-in">
        {items.map((i) => (
          <div className="trust-item" key={i.t}>
            {i.icon}
            <div>
              <strong>{i.t}</strong>
              <span>{i.d}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["Designed for presence", "Everyday by design", "Not louder. Sharper.", "Black Edition", "The detail matters"];
  const row = [...words, ...words];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        {[...row, ...row].map((w, i) => (
          <span key={i}>
            {w}
            <span className="star" style={{ paddingLeft: 60 }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const TABS: { key: string; label: string; test: (p: Product) => boolean }[] = [
  { key: "all", label: "New in", test: () => true },
  { key: "tees", label: "Tees", test: (p) => p.category === "tees" },
  { key: "hoodies", label: "Hoodies", test: (p) => p.category === "hoodies" },
  { key: "black", label: "Black Edition", test: (p) => p.edition === "black" },
];

function ProductTabs() {
  const { products, loading } = useCatalog();
  const [tab, setTab] = useState("all");
  const t = TABS.find((x) => x.key === tab)!;
  const list = products.filter(t.test).slice(0, 8);
  return (
    <section className="wrap section">
      <div className="section-head" style={{ marginBottom: 20 }}>
        <div>
          <h2 className="h2">Shop the collection</h2>
          <p className="body">Heavyweight essentials and limited capsule pieces.</p>
        </div>
        <Link to="/shop" className="text-link">View all <ArrowIcon /></Link>
      </div>
      <div className="tabs" role="tablist" aria-label="Filter products">
        {TABS.map((x) => (
          <button key={x.key} role="tab" className="tab" aria-selected={tab === x.key} onClick={() => setTab(x.key)}>
            {x.label}
          </button>
        ))}
      </div>
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <div className="grid" role="tabpanel">
          {list.map((p, i) => (
            <ProductCard key={`${tab}-${p.id}`} p={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}

function ShopTheLook() {
  const { products } = useCatalog();
  const [open, setOpen] = useState(false);
  const find = (slug: string, fallback: (p: Product) => boolean) => products.find((p) => p.slug === slug) ?? products.find(fallback);
  const tee = find("essential-tee-white", (p) => p.category === "tees" && p.colour === "White");
  const picks = [
    { p: tee, note: "As worn" },
    { p: find("essential-tee-obsidian", (p) => p.category === "tees" && p.colour === "Obsidian" && p.edition === "core"), note: "Also in obsidian" },
    { p: find("signature-hoodie-obsidian", (p) => p.category === "hoodies" && p.edition === "core"), note: "Layer it" },
  ].filter((x): x is { p: Product; note: string } => !!x.p);

  return (
    <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <div className="stl">
        <Reveal className="stl-media">
          <img src={img("tee-white-lifestyle.jpg")} alt="Model wearing the JINN Essential Tee in white with sunglasses" loading="lazy" onClick={() => setOpen(false)} />
          {tee && (
            <>
              <button
                className="hotspot"
                style={{ left: "50%", top: "56%" }}
                aria-label={`${tee.name} — show product`}
                aria-expanded={open}
                onClick={() => setOpen(true)}
                onMouseEnter={() => setOpen(true)}
              >
                +
              </button>
              <Link to={`/product/${tee.slug}`} className={`hot-card ${open ? "on" : ""}`} onMouseLeave={() => setOpen(false)}>
                <img src={tee.images[0]?.src} alt="" />
                <span>
                  <span className="card-name" style={{ display: "block" }}>{tee.name}</span>
                  <span className="card-sub" style={{ display: "block" }}>{tee.colour}</span>
                  <span className="price" style={{ display: "block", fontSize: 14 }}>{money(tee.price, tee.currency.symbol)}</span>
                </span>
              </Link>
            </>
          )}
        </Reveal>
        <Reveal d={120}>
          <p className="label muted">Shop the look</p>
          <h2 className="h2" style={{ marginTop: 10 }}>Clean, sharp, everyday.</h2>
          <p className="body" style={{ marginTop: 12, maxWidth: "44ch" }}>
            The Essential Tee in white — heavyweight, oversized and finished with a small chest wordmark. Wear it alone or layered under the Signature Hoodie.
          </p>
          <ul className="stl-list">
            {picks.map(({ p, note }) => (
              <li key={p.id}>
                <Link to={`/product/${p.slug}`} className="stl-item">
                  <img src={p.images[0]?.src} alt="" loading="lazy" />
                  <span>
                    <span className="note">{note}</span>
                    <span className="card-name" style={{ display: "block" }}>{p.name}</span>
                    <span className="card-sub">{p.colour}</span>
                  </span>
                  <span className="price">{money(p.price, p.currency.symbol)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/shop" className="btn">Shop all pieces</Link>
        </Reveal>
      </div>
    </section>
  );
}

const FAQS = [
  ["How long does delivery take?", `Orders are delivered across Pakistan in 3–5 working days. Standard delivery is ${money(DELIVERY.fee)}, and free on orders over ${money(DELIVERY.freeOver)}.`],
  ["Can I pay cash on delivery?", "Yes. Cash on delivery is available on every order — our courier will call before delivering."],
  ["What if it doesn't fit?", "Unworn pieces with tags attached can be returned or exchanged for another size within 14 days of delivery."],
  ["How do JINN pieces fit?", "Our tees and hoodies have a relaxed, oversized fit. Take your usual size, or size down for a closer fit. Every product page has a size guide."],
  ["What is Black Edition?", "Black Edition is our limited capsule: individually numbered pieces in deep matte black, delivered in a rigid presentation box with an edition card."],
  ["How do I follow my order?", "You'll get an order confirmation by email. If you create an account at checkout, you can follow your orders under My account."],
];

export default function Home() {
  usePageMeta("/");
  return (
    <>
      <HeroSlider />
      <TrustStrip />

      {/* Shop by category */}
      <section className="section wrap">
        <div className="section-head">
          <h2 className="h2">Shop by category</h2>
        </div>
        <div className="cats">
          {[
            { to: "/shop?c=tees", src: "tee-obsidian-front.jpg", t: "Tees", d: "Oversized, 240 GSM" },
            { to: "/shop?c=hoodies", src: "hoodie-signature-lifestyle.jpg", t: "Hoodies", d: "Brushed fleece, 420 GSM" },
            { to: "/black-edition", src: "box-black.jpg", t: "Black Edition", d: "Limited, numbered pieces" },
          ].map((c, i) => (
            <Reveal key={c.t} d={i * 80}>
              <Link to={c.to} className="cat">
                <div className="cat-media">
                  <img src={img(c.src)} alt="" loading="lazy" />
                </div>
                <div className="cat-foot">
                  <span>
                    <span className="h3" style={{ display: "block" }}>{c.t}</span>
                    <span className="card-sub">{c.d}</span>
                  </span>
                  <ArrowIcon />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <Marquee />
      <ProductTabs />

      {/* Black Edition feature */}
      <section className="feature">
        <div className="feature-media">
          <img src={img("bag-black.jpg")} alt="Black Edition shopping bag with rope handles" loading="lazy" />
        </div>
        <div className="feature-copy">
          <p className="label seal eyebrow">Black Edition · Capsule 01</p>
          <h2 className="h2">Every detail has purpose.</h2>
          <p className="body">
            A limited capsule in deep matte black — tonal stitching, silver-foil marks and individually numbered pieces, delivered in a rigid presentation box with an edition bag.
          </p>
          <Link to="/black-edition" className="btn btn-light">Explore Black Edition</Link>
        </div>
      </section>

      <div className="section" style={{ paddingBottom: 0 }} />
      <ShopTheLook />

      {/* Quality */}
      <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
        <div className="quality">
          <Reveal>
            <p className="label muted">The details</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Made properly. Finished precisely.</h2>
            <ul className="quality-list">
              <li><span>Fabric</span><span>240–480 GSM combed cotton and brushed fleece</span></li>
              <li><span>Fit</span><span>Relaxed, dropped-shoulder silhouettes in S–XXL</span></li>
              <li><span>Finish</span><span>Woven neck labels, tonal stitching, metal-tipped cords</span></li>
              <li><span>Care</span><span>Pre-washed for minimal shrinkage</span></li>
            </ul>
            <Link to="/about" className="text-link">Our story <ArrowIcon /></Link>
          </Reveal>
          <Reveal d={120} className="quality-media">
            <img src={img("label-woven-white.jpg")} alt="Woven JINN neck label inside a white tee" loading="lazy" />
            <img src={img("hang-tag-black.jpg")} alt="Matte black JINN hang tag" loading="lazy" />
          </Reveal>
        </div>
      </section>

      {/* Lookbook strip */}
      <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
        <div className="section-head">
          <div>
            <h2 className="h2">As worn</h2>
            <p className="body">Collection 01, shot in natural side-light.</p>
          </div>
          <Link to="/lookbook" className="text-link">Lookbook <ArrowIcon /></Link>
        </div>
        <div className="strip">
          {[
            ["hoodie-signature-lifestyle.jpg", "Signature Hoodie", "/shop?c=hoodies"],
            ["tee-white-lifestyle.jpg", "Essential Tee", "/shop?c=tees"],
            ["hoodie-back-print.jpg", "Back Print Hoodie", "/shop?c=hoodies"],
            ["edge-tab-detail.jpg", "Edge tab detail", "/shop"],
            ["tee-obsidian-front.jpg", "Essential Tee", "/shop?c=tees"],
            ["box-presentation.jpg", "Presentation Set", "/black-edition"],
          ].map(([src, cap, to]) => (
            <Link key={src} to={to}>
              <img src={img(src)} alt={cap} loading="lazy" />
              <span className="strip-cap">{cap}</span>
            </Link>
          ))}
        </div>
      </section>

      <FAQ />
      <Newsletter />
    </>
  );
}

/** Delivery / payment / sizing questions — on the home page and the contact page. */
export function FAQ({ contactLink = true }: { contactLink?: boolean }) {
  return (
    <section className="wrap" id="faq" style={{ paddingBottom: "var(--section)" }}>
      <div className="faq">
        <div>
          <p className="label muted">Help</p>
          <h2 className="h2" style={{ marginTop: 10 }}>Questions, answered.</h2>
          <p className="body" style={{ marginTop: 12 }}>Delivery, payment, sizing and returns — everything you need before you order.</p>
          {contactLink && (
            <Link to="/contact" className="text-link" style={{ marginTop: 20 }}>Still need help? Contact us <ArrowIcon /></Link>
          )}
        </div>
        <div>
          {FAQS.map(([q, a], i) => (
            <details className="acc" key={q} open={i === 0}>
              <summary>{q}</summary>
              <div className="acc-body">{a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
