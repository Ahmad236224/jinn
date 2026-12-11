import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { shotSrcSet } from "../lib/shoot";
import { ArrowIcon, BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon, WhatsAppIcon } from "./Icons";
import { money, useBag, useCatalog } from "../lib/store";
import { ACCOUNT_URL, checkoutUrl, DELIVERY, subscribe } from "../lib/wp";
import { CONTACT } from "../lib/contact";
import type { Product } from "../lib/types";

/** Gentle fade-up once content scrolls into view. */
export function Reveal({ children, d = 0, className = "" }: { children: ReactNode; d?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ ["--d" as string]: `${d}ms` }}>
      {children}
    </div>
  );
}

const NAV = [
  { to: "/shop", label: "Shop all" },
  { to: "/shop?c=trousers", label: "Trousers" },
  { to: "/shop?c=hoodies", label: "Hoodies" },
  { to: "/black-edition", label: "Black Edition" },
];
const CONTACT_LINK = { to: "/contact", label: "Contact" };

export function AnnouncementBar() {
  return (
    <div className="announce" role="note">
      <span>Free delivery across Pakistan on orders over {money(DELIVERY.freeOver)}</span>
      <span>Cash on delivery available</span>
      <span>Easy 14-day returns</span>
    </div>
  );
}

export function Header() {
  const { count, setOpen } = useBag();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { pathname, search: qs } = useLocation();
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname, qs]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  // On small screens the header tucks away while scrolling down and returns on scroll up (CSS limits it to ≤960px).
  const [tuck, setTuck] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) > 6) {
          setTuck(y > last && y > 320);
          last = y;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (to: string) => {
    const [p, q] = to.split("?");
    return pathname === p && (q ? qs === `?${q}` : !qs || p !== "/shop");
  };

  return (
    <>
      <header className={`header ${tuck && !menu && !search ? "tuck" : ""}`}>
        <div className="wrap header-in">
          <button className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="Open menu">
            <MenuIcon />
          </button>
          <nav className="nav" aria-label="Primary">
            {[...NAV, CONTACT_LINK].map((n) => (
              <NavLink key={n.to} to={n.to} className={() => (isActive(n.to) ? "active" : "")}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="brand" aria-label="JINN — home">
            <Logo />
          </Link>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => setSearch(true)} aria-label="Search">
              <SearchIcon />
            </button>
            {ACCOUNT_URL && (
              <a className="icon-btn hide-sm" href={ACCOUNT_URL} aria-label="My account">
                <UserIcon />
              </a>
            )}
            <button className="icon-btn" onClick={() => setOpen(true)} aria-label={`Bag, ${count} items`}>
              <BagIcon />
              {count > 0 && <span className="count">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <nav className={`mnav ${menu ? "on" : ""}`} aria-label="Menu" aria-hidden={!menu}>
        <div className="mnav-head">
          <Logo className="mnav-logo" />
          <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>
        {[...NAV, { to: "/lookbook", label: "Lookbook" }, { to: "/about", label: "About" }, CONTACT_LINK].map((n) => (
          <Link key={n.to} to={n.to} tabIndex={menu ? 0 : -1}>
            {n.label} <ArrowIcon />
          </Link>
        ))}
        {ACCOUNT_URL && (
          <a href={ACCOUNT_URL} tabIndex={menu ? 0 : -1}>
            My account <ArrowIcon />
          </a>
        )}
        <div className="mnav-foot">
          <span>Need help?</span>
          <a href={`mailto:${CONTACT.email}`} tabIndex={menu ? 0 : -1}>{CONTACT.email}</a>
          <a href={`tel:+${CONTACT.phoneDigits}`} tabIndex={menu ? 0 : -1}>{CONTACT.phone}</a>
        </div>
      </nav>

      <SearchPanel open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function SearchPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products } = useCatalog();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
    else setQ("");
  }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return products.slice(0, 4);
    return products.filter((p) => `${p.name} ${p.colour} ${p.category} ${p.edition === "black" ? "black edition" : ""}`.toLowerCase().includes(t));
  }, [q, products]);
  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={onClose} />
      <div className={`search ${open ? "on" : ""}`} role="dialog" aria-label="Search" aria-hidden={!open}>
        <div className="wrap">
          <div className="search-bar">
            <SearchIcon />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hoodies, trousers, Black Edition…" aria-label="Search products" />
            <button className="icon-btn" onClick={onClose} aria-label="Close search">
              <CloseIcon />
            </button>
          </div>
          <p className="label muted" style={{ paddingTop: 20, fontSize: 11 }}>
            {q.trim() ? `${hits.length} result${hits.length === 1 ? "" : "s"}` : "Popular right now"}
          </p>
          <div className="search-results">
            {hits.map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} className="search-hit" onClick={onClose}>
                <img src={p.images[0]?.src} alt="" />
                <span>
                  <span className="card-name" style={{ display: "block" }}>{p.name}</span>
                  <span className="card-sub">{p.colour}</span>
                  <span className="price" style={{ display: "block", fontSize: 14 }}>{money(p.price, p.currency.symbol)}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  return (
    <section className="news section">
      <div className="wrap">
        <p className="label muted">The JINN list</p>
        <h2 className="h2" style={{ marginTop: 10 }}>First access to every drop.</h2>
        <p className="body">New releases, restocks and Black Edition launches — straight to your inbox. No noise.</p>
        <form
          className="signup"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!/^\S+@\S+\.\S+$/.test(email)) return setState("err");
            const ok = await subscribe(email).catch(() => false);
            setState(ok ? "ok" : "err");
            if (ok) setEmail("");
          }}
        >
          <label htmlFor="em" className="sr-only">Email address</label>
          <input id="em" type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" type="submit">Subscribe</button>
        </form>
        {state === "ok" && <p className="form-msg">Thank you — you're on the list.</p>}
        {state === "err" && <p className="form-msg">Please enter a valid email address.</p>}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label="JINN — home">
              <Logo />
            </Link>
            <p className="body">Premium menswear streetwear. Quiet luxury, distinct edge — built for presence.</p>
            <p className="footer-contact">
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <a href={`tel:+${CONTACT.phoneDigits}`}>{CONTACT.phone}</a>
            </p>
          </div>
          <div>
            <h4 className="label">Shop</h4>
            <ul>
              <li><Link to="/shop">Shop all</Link></li>
              <li><Link to="/shop?c=trousers">Trousers</Link></li>
              <li><Link to="/shop?c=hoodies">Hoodies</Link></li>
              <li><Link to="/black-edition">Black Edition</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="label">Help</h4>
            <ul>
              <li><Link to="/contact">Contact us</Link></li>
              <li><Link to="/delivery">Delivery</Link></li>
              <li><Link to="/returns">Returns &amp; exchanges</Link></li>
              <li><Link to="/about#care">Size guide</Link></li>
              {ACCOUNT_URL && <li><a href={`${ACCOUNT_URL}orders/`}>Track my order</a></li>}
            </ul>
          </div>
          <div>
            <h4 className="label">JINN</h4>
            <ul>
              <li><Link to="/about">Our story</Link></li>
              <li><Link to="/lookbook">Lookbook</Link></li>
              {ACCOUNT_URL && <li><a href={ACCOUNT_URL}>My account</a></li>}
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} JINN. All rights reserved.</span>
          <span className="footer-legal">
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms &amp; conditions</Link>
          </span>
          <a className="made-by" href="https://quishub.com/" target="_blank" rel="noopener">
            <span>Made by</span>
            <span className="made-by-badge">
              <img src={`${import.meta.env.BASE_URL}images/quishub-logo.webp`} alt="Quishub" width="256" height="82" loading="lazy" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}

/** How wide a product card is on screen, so the browser picks the right photo size. */
const CARD_SIZES = "(max-width: 860px) 50vw, 25vw";

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add } = useBag();
  const [a, b] = p.images;
  const url = `/product/${p.slug}`;
  return (
    <Reveal d={(index % 4) * 70}>
      <article className="card">
        <div style={{ position: "relative" }}>
          <Link to={url} className="card-media" aria-label={`${p.name}, ${p.colour}`}>
            {p.edition === "black" && <span className="badge dark">Limited{p.run ? ` · ${p.run} pcs` : ""}</span>}
            {!p.inStock && <span className="badge">Sold out</span>}
            {a && <img src={a.src} srcSet={shotSrcSet(a.src)} sizes={CARD_SIZES} alt={a.alt} loading="lazy" />}
            {b && <img src={b.src} srcSet={shotSrcSet(b.src)} sizes={CARD_SIZES} alt="" aria-hidden loading="lazy" />}
          </Link>
          {p.inStock && (
            <div className="quick">
              <p>Quick add</p>
              <div className="quick-sizes">
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => add(p, s)} aria-label={`Add ${p.name} size ${s} to bag`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <Link to={url} className="card-info">
          <h3 className="card-name">{p.name}</h3>
          <span className="card-sub">{p.colour}</span>
          <span className="price">{money(p.price, p.currency.symbol)}</span>
        </Link>
      </article>
    </Reveal>
  );
}

export function ProductGrid({ filter, cols, limit }: { filter: (p: Product) => boolean; cols?: 3; limit?: number }) {
  const { products, loading } = useCatalog();
  if (loading) return <p className="muted">Loading…</p>;
  const list = products.filter(filter).slice(0, limit);
  if (!list.length) return <p className="muted">Nothing here yet — check back soon.</p>;
  return (
    <div className={`grid ${cols === 3 ? "cols-3" : ""}`}>
      {list.map((p, i) => (
        <ProductCard key={p.id} p={p} index={i} />
      ))}
    </div>
  );
}

/** Floating "chat on WhatsApp" button — on product pages the message names the piece. */
export function WhatsAppButton() {
  const { pathname } = useLocation();
  const { products } = useCatalog();
  const slug = pathname.startsWith("/product/") ? decodeURIComponent(pathname.slice(9)) : "";
  const p = slug ? products.find((x) => x.slug === slug) : undefined;
  const text = p
    ? `Hi JINN, I have a question about the ${p.name}${p.colour ? ` (${p.colour})` : ""}.`
    : "Hi JINN, I have a question.";
  return (
    <a
      className="wa-fab"
      href={`https://wa.me/${CONTACT.phoneDigits}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <WhatsAppIcon width={26} height={26} />
    </a>
  );
}

export function BagDrawer() {
  const { lines, open, setOpen, setQty, remove, subtotal, count } = useBag();
  const { products } = useCatalog();
  const symbol = products[0]?.currency.symbol ?? "Rs.";
  const url = checkoutUrl(lines);
  const left = Math.max(0, DELIVERY.freeOver - subtotal);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setOpen]);
  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "on" : ""}`} aria-label="Shopping bag" aria-hidden={!open}>
        <div className="drawer-head">
          <p className="label">Your bag ({count})</p>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag">
            <CloseIcon />
          </button>
        </div>
        {lines.length > 0 && (
          <div className="ship-meter">
            {left > 0 ? (
              <>You're <strong>{money(left, symbol)}</strong> away from free delivery.</>
            ) : (
              <strong>Your order qualifies for free delivery.</strong>
            )}
            <div className="meter"><span style={{ width: `${Math.min(100, (subtotal / DELIVERY.freeOver) * 100)}%` }} /></div>
          </div>
        )}
        <div className="drawer-body">
          {!lines.length && (
            <div className="empty">
              <BagIcon width={32} height={32} />
              <p className="h3">Your bag is empty</p>
              <Link to="/shop" className="btn" onClick={() => setOpen(false)}>Start shopping</Link>
            </div>
          )}
          {lines.map((l) => (
            <div className="line" key={l.key}>
              <Link to={`/product/${l.slug}`} onClick={() => setOpen(false)}>
                <img src={l.image} alt="" />
              </Link>
              <div>
                <p className="line-name">{l.name}</p>
                <p className="line-meta">
                  Size {l.size}
                  {l.edition === "black" && " · Black Edition"}
                </p>
                <div className="qty">
                  <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease quantity">–</button>
                  <span>{l.qty}</span>
                  <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div style={{ textAlign: "right", display: "grid", alignContent: "space-between", justifyItems: "end" }}>
                <span className="price">{money(l.price * l.qty, symbol)}</span>
                <button className="remove" onClick={() => remove(l.key)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        {lines.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-row"><span>Subtotal</span><span>{money(subtotal, symbol)}</span></div>
            <div className="sum-row"><span>Delivery</span><span>{left > 0 ? money(DELIVERY.fee, symbol) : "Free"}</span></div>
            <div className="sum-row total"><span>Total</span><span>{money(subtotal + (left > 0 ? DELIVERY.fee : 0), symbol)}</span></div>
            {url ? (
              <a className="btn btn-block" href={url}>Checkout</a>
            ) : (
              <>
                <button className="btn btn-block" disabled>Checkout</button>
                <p className="notice">Online checkout is coming soon.</p>
              </>
            )}
            <button className="text-link" style={{ justifySelf: "center", border: 0 }} onClick={() => setOpen(false)}>
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
