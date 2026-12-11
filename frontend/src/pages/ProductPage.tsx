import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ProductGrid } from "../components/Chrome";
import { CashIcon, ReturnIcon, RulerIcon, TruckIcon } from "../components/Icons";
import { money, useBag, useCatalog } from "../lib/store";
import { checkoutUrl, DELIVERY } from "../lib/wp";
import { NotFound } from "./Editorial";
import { usePageMeta } from "../lib/usePageMeta";
import { productMeta } from "../lib/seo";

const SIZE_GUIDE = [
  ["S", "104", "70", "56"],
  ["M", "110", "72", "58"],
  ["L", "116", "74", "60"],
  ["XL", "122", "76", "62"],
  ["XXL", "128", "78", "64"],
];

export default function ProductPage() {
  const { slug } = useParams();
  const { products, loading } = useCatalog();
  const { add } = useBag();
  const p = products.find((x) => x.slug === slug);
  const [size, setSize] = useState("");
  const [error, setError] = useState(false);
  const [active, setActive] = useState(0);
  const [guide, setGuide] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const swipeX = useRef<number | null>(null);
  const [stickyBuy, setStickyBuy] = useState(false);
  usePageMeta(p ? productMeta(p) : null);

  useEffect(() => {
    setSize("");
    setError(false);
    setActive(0);
  }, [slug]);

  // Phones: show a fixed "Add to bag" bar whenever the main buttons are off screen.
  const found = !!p;
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStickyBuy(!e.isIntersecting));
    io.observe(el);
    document.body.classList.add("has-sticky-buy");
    return () => {
      io.disconnect();
      document.body.classList.remove("has-sticky-buy");
    };
  }, [found, slug]);

  // Black Edition pieces keep the black capsule theme.
  useEffect(() => {
    if (!p) return;
    document.documentElement.dataset.theme = p.edition === "black" ? "black" : "core";
    return () => {
      document.documentElement.dataset.theme = "core";
    };
  }, [p]);

  if (loading) return <div className="wrap section muted">Loading…</div>;
  if (!p) return <NotFound />;

  const need = () => {
    if (size) return true;
    setError(true);
    return false;
  };
  const stickyAdd = () => {
    if (size) return add(p, size);
    setError(true);
    sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const count = p.images.length;
  const go = (d: number) => count > 1 && setActive((i) => (i + d + count) % count);
  const buyNow = () => {
    if (!need()) return;
    const url = checkoutUrl([{ productId: p.id, qty: 1, size }]);
    if (url) window.location.href = url;
    else add(p, size);
  };

  const parent = p.edition === "black" ? { to: "/black-edition", l: "Black Edition" } : { to: `/shop?c=${p.category}`, l: p.category[0].toUpperCase() + p.category.slice(1) };
  const img = p.images[active] ?? p.images[0];

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <Link to={parent.to}>{parent.l}</Link> / <span>{p.name}</span>
      </nav>

      <div className="pdp">
        <div className="gallery">
          <div className="thumbs">
            {p.images.map((im, i) => (
              <button key={im.src + i} aria-current={i === active} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`}>
                <img src={im.src.replace(/-lg\.jpg$/, "-sm.jpg")} alt="" />
              </button>
            ))}
          </div>
          <div
            className="main-img"
            onPointerDown={(e) => (swipeX.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipeX.current === null) return;
              const dx = e.clientX - swipeX.current;
              swipeX.current = null;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => (swipeX.current = null)}
          >
            {img && <img src={img.src} alt={img.alt} draggable={false} />}
            {count > 1 && <span className="img-count" aria-hidden>{active + 1} / {count}</span>}
          </div>
        </div>

        <div className="pdp-info">
          <div>
            {p.edition === "black" && (
              <p className="label seal" style={{ marginBottom: 12 }}>
                Black Edition{p.run ? ` · Limited to ${p.run} pieces` : ""}
              </p>
            )}
            <h1 className="h2">{p.name}</h1>
            <p className="muted" style={{ marginTop: 6 }}>{p.colour}{p.style && ` · ${p.style}`}</p>
          </div>
          <p className="pdp-price">{money(p.price, p.currency.symbol)}</p>
          <p className="body">{p.description}</p>

          <div ref={sizesRef}>
            <div className="pdp-row">
              <strong>Size{size && `: ${size}`}</strong>
              {p.category !== "trousers" && ( // the chart below is for tops; trouser sizes to come
                <button className="muted" style={{ display: "inline-flex", gap: 6, alignItems: "center", textDecoration: "underline" }} onClick={() => setGuide((g) => !g)}>
                  <RulerIcon width={18} height={18} /> Size guide
                </button>
              )}
            </div>
            <div className="sizes" role="group" aria-label="Choose a size">
              {p.sizes.map((s) => (
                <button key={s} className="size" aria-pressed={size === s} onClick={() => (setSize(s), setError(false))}>
                  {s}
                </button>
              ))}
            </div>
            {error && <p className="size-error" role="alert" style={{ marginTop: 8 }}>Please select a size.</p>}
            {guide && p.category !== "trousers" && (
              <table className="size-table" style={{ marginTop: 14 }}>
                <thead><tr><th>Size</th><th>Chest (cm)</th><th>Length</th><th>Shoulder</th></tr></thead>
                <tbody>{SIZE_GUIDE.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
              </table>
            )}
          </div>

          <div className="buy" ref={buyRef}>
            <button className="btn btn-block" disabled={!p.inStock} onClick={() => need() && add(p, size)}>
              {p.inStock ? "Add to bag" : "Sold out"}
            </button>
            {p.inStock && (
              <button className="btn btn-ghost btn-block" onClick={buyNow}>Buy it now</button>
            )}
          </div>

          <ul className="perks">
            <li><TruckIcon /> Delivery in 3–5 working days · free over {money(DELIVERY.freeOver, p.currency.symbol)}</li>
            <li><CashIcon /> Cash on delivery available</li>
            <li><ReturnIcon /> Easy 14-day returns and size exchanges</li>
          </ul>

          <div>
            {p.details.length > 0 && (
              <details className="acc" open>
                <summary>Details</summary>
                <div className="acc-body">
                  <ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
              </details>
            )}
            <details className="acc">
              <summary>Fit &amp; care</summary>
              <div className="acc-body">
                Relaxed fit — take your usual size, or size down for a closer fit. Wash cold, inside out. Do not tumble dry. Iron on reverse, avoiding prints.
              </div>
            </details>
            <details className="acc">
              <summary>Delivery &amp; returns</summary>
              <div className="acc-body">
                Delivered nationwide in 3–5 working days. Standard delivery is {money(DELIVERY.fee, p.currency.symbol)}, free on orders over {money(DELIVERY.freeOver, p.currency.symbol)}.
                Unworn pieces with tags attached can be returned or exchanged within 14 days.
                {p.edition === "black" && " Black Edition pieces ship in the rigid presentation box."}{" "}
                Read our <Link to="/delivery" style={{ textDecoration: "underline" }}>delivery</Link> and{" "}
                <Link to="/returns" style={{ textDecoration: "underline" }}>returns</Link> policies.
              </div>
            </details>
          </div>
        </div>
      </div>

      <section style={{ paddingBottom: "var(--section)" }}>
        <div className="section-head">
          <h2 className="h2">{p.edition === "black" ? "More from the capsule" : "You may also like"}</h2>
        </div>
        <ProductGrid filter={(x) => x.id !== p.id && x.edition === p.edition} limit={4} />
      </section>

      {p.inStock && (
        <div className={`sticky-buy ${stickyBuy ? "on" : ""}`} aria-hidden={!stickyBuy}>
          <div className="sticky-buy-info">
            <strong>{p.name}</strong>
            <span>{money(p.price, p.currency.symbol)}{size ? ` · Size ${size}` : ""}</span>
          </div>
          <button className="btn" onClick={stickyAdd} tabIndex={stickyBuy ? 0 : -1}>
            {size ? "Add to bag" : "Choose size"}
          </button>
        </div>
      )}
    </div>
  );
}
