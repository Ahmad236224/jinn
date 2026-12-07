import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadProducts } from "./wp";
import type { CartLine, Product } from "./types";

/* ── Products ─────────────────────────────────────────── */
type Catalog = { products: Product[]; loading: boolean; source: "wordpress" | "local" };
const CatalogCtx = createContext<Catalog>({ products: [], loading: true, source: "local" });

/* ── Bag ──────────────────────────────────────────────── */
type Bag = {
  lines: CartLine[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (p: Product, size: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  count: number;
  subtotal: number;
};
const BagCtx = createContext<Bag | null>(null);
const KEY = "jinn.bag.v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>({ products: [], loading: true, source: "local" });
  useEffect(() => {
    loadProducts().then((r) => setCatalog({ ...r, loading: false }));
  }, []);

  // Returning from the WooCommerce thank-you page (?order=complete): the order is placed, so start with an empty bag.
  const [orderDone, setOrderDone] = useState(() => new URLSearchParams(location.search).get("order") === "complete");
  const [lines, setLines] = useState<CartLine[]>(() => {
    if (orderDone) return [];
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(lines)), [lines]);
  useEffect(() => {
    if (!orderDone) return;
    const url = new URL(location.href);
    url.searchParams.delete("order");
    history.replaceState(history.state, "", url);
    const t = setTimeout(() => setOrderDone(false), 6000);
    return () => clearTimeout(t);
  }, [orderDone]);

  const add = useCallback((p: Product, size: string) => {
    const key = `${p.id}-${size}`;
    setLines((ls) => {
      const hit = ls.find((l) => l.key === key);
      if (hit) return ls.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      return [
        ...ls,
        { key, productId: p.id, slug: p.slug, name: `${p.name} — ${p.colour}`, size, price: p.price, qty: 1, image: p.images[0]?.src ?? "", edition: p.edition },
      ];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((key: string, qty: number) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(9, qty)) } : l))), []);
  const remove = useCallback((key: string) => setLines((ls) => ls.filter((l) => l.key !== key)), []);

  const bag = useMemo<Bag>(
    () => ({
      lines,
      open,
      setOpen,
      add,
      setQty,
      remove,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
    }),
    [lines, open, add, setQty, remove],
  );

  return (
    <CatalogCtx.Provider value={catalog}>
      <BagCtx.Provider value={bag}>
        {children}
        {orderDone && (
          <div className="toast" role="status">
            Thank you — your order has been placed. We'll call to confirm delivery.
          </div>
        )}
      </BagCtx.Provider>
    </CatalogCtx.Provider>
  );
}

export const useCatalog = () => useContext(CatalogCtx);
export function useBag() {
  const b = useContext(BagCtx);
  if (!b) throw new Error("useBag outside StoreProvider");
  return b;
}

export function money(n: number, symbol = "Rs.") {
  return `${symbol} ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
