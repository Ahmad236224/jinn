import { useState } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/HeroStyles";
import { Newsletter, ProductCard, Reveal } from "../components/Chrome";
import { ArrowIcon, CashIcon, ReturnIcon, ShieldIcon, TruckIcon } from "../components/Icons";
import { money, useCatalog } from "../lib/store";
import { DELIVERY } from "../lib/wp";
import type { Product } from "../lib/types";
import { usePageMeta } from "../lib/usePageMeta";
import { ON_SET, shot } from "../lib/shoot";

/** Where the "As worn" photos lead. */
const LOOKS_PAGE = import.meta.env.DEV ? "/rail" : "/lookbook";

export function TrustStrip() {
  const items = [
    { icon: <TruckIcon />, t: "Free delivery", d: `On orders over ${money(DELIVERY.freeOver)}` },
    { icon: <CashIcon />, t: "Cash on delivery", d: "Pay when it arrives" },
    { icon: <ReturnIcon />, t: "14-day returns", d: "Easy size exchanges" },
    { icon: <ShieldIcon />, t: "Premium fabrics", d: "420–480 GSM fleece" },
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
  { key: "trousers", label: "Trousers", test: (p) => p.category === "trousers" },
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
  const main = find("signature-hoodie-obsidian", (p) => p.category === "hoodies" && p.edition === "core");
  const picks = [
    { p: main, note: "Hoodie" },
    { p: find("back-print-hoodie-obsidian", (p) => p.category === "hoodies" && p !== main), note: "With back print" },
    { p: find("black-edition-hoodie-no-01", (p) => p.category === "hoodies" && p.edition === "black"), note: "Black Edition" },
  ].filter((x): x is { p: Product; note: string } => !!x.p);

  return (
    <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <div className="stl">
        <Reveal className="stl-media">
          <img src={shot("3370", "lg")} alt="Model in a black JINN hoodie" loading="lazy" onClick={() => setOpen(false)} />
          {main && (
            <>
              <button
                className="hotspot"
                style={{ left: "50%", top: "56%" }}
                aria-label={`${main.name} — show product`}
                aria-expanded={open}
                onClick={() => setOpen(true)}
                onMouseEnter={() => setOpen(true)}
              >
                +
              </button>
              <Link to={`/product/${main.slug}`} className={`hot-card ${open ? "on" : ""}`} onMouseLeave={() => setOpen(false)}>
                <img src={main.images[0]?.src} alt="" />
                <span>
                  <span className="card-name" style={{ display: "block" }}>{main.name}</span>
                  <span className="card-sub" style={{ display: "block" }}>{main.colour}</span>
                  <span className="price" style={{ display: "block", fontSize: 14 }}>{money(main.price, main.currency.symbol)}</span>
                </span>
              </Link>
            </>
          )}
        </Reveal>
        <Reveal d={120}>
          <p className="label muted">Shop the look</p>
          <h2 className="h2" style={{ marginTop: 10 }}>Built for every day.</h2>
          <p className="body" style={{ marginTop: 12, maxWidth: "44ch" }}>
            Heavyweight black hoodies with a dropped shoulder and a clean chest mark. Pick the one that suits you.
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
  ["How do JINN pieces fit?", "Our hoodies and trousers have a relaxed, oversized fit. Take your usual size, or size down for a closer fit. Hoodie pages have a size guide."],
  ["What is Black Edition?", "Black Edition is our limited capsule: individually numbered pieces in deep matte black, delivered in a rigid presentation box with an edition card."],
  ["How do I follow my order?", "You'll get an order confirmation by email. If you create an account at checkout, you can follow your orders under My account."],
];

export default function Home() {
  usePageMeta("/");
  return (
    <>
      <Hero />

      {/* Shop by category */}
      <section className="section wrap">
        <div className="section-head">
          <h2 className="h2">Shop by category</h2>
        </div>
        <div className="cats">
          {[
            { to: "/shop?c=trousers", src: shot("3340"), t: "Trousers", d: "Wide-leg, printed" },
            { to: "/shop?c=hoodies", src: shot("3338"), t: "Hoodies", d: "Brushed fleece, 420 GSM" },
            { to: "/black-edition", src: shot("3535"), t: "Black Edition", d: "Limited, numbered pieces" },
          ].map((c, i) => (
            <Reveal key={c.t} d={i * 80}>
              <Link to={c.to} className="cat">
                <div className="cat-media">
                  <img src={c.src} alt="" loading="lazy" />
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
          <img src={shot("3532", "lg")} alt="Model in a black JINN hoodie under blue light" loading="lazy" style={{ objectPosition: "50% 30%" }} />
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
              <li><span>Fabric</span><span>420–480 GSM brushed fleece hoodies</span></li>
              <li><span>Fit</span><span>Relaxed, dropped-shoulder silhouettes in S–XXL</span></li>
              <li><span>Finish</span><span>Woven neck labels, tonal stitching, metal-tipped cords</span></li>
              <li><span>Care</span><span>Pre-washed for minimal shrinkage</span></li>
            </ul>
            <Link to="/about" className="text-link">Our story <ArrowIcon /></Link>
          </Reveal>
          <Reveal d={120} className="quality-media">
            <img src={shot("3367")} alt="Close-up of a black JINN hoodie and printed trousers" loading="lazy" />
            <img src={shot("3340")} alt="Close-up of the printed wide-leg trousers" loading="lazy" />
          </Reveal>
        </div>
      </section>

      {/* As worn: photos from the shoot */}
      <section className="wrap" style={{ paddingBottom: "var(--section)" }}>
        <div className="section-head">
          <div>
            <h2 className="h2">As worn</h2>
            <p className="body">From the new shoot: on the street, and after dark.</p>
          </div>
          <Link to={LOOKS_PAGE} className="text-link">See every look <ArrowIcon /></Link>
        </div>
        <div className="worn">
          {ON_SET.slice(0, 5).map((s, i) => (
            <Link key={s.id} to={LOOKS_PAGE} className={`worn-tile worn-${i + 1}`}>
              <img src={shot(s.id, i === 0 ? "lg" : "sm")} alt={s.alt} loading="lazy" />
              <span className="worn-n">{String(i + 1).padStart(2, "0")}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Delivery, payment and returns: kept low on the page, the client wants the hero and products first */}
      <div className="trust-low">
        <TrustStrip />
      </div>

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
