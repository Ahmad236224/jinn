import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/Chrome";
import { useCatalog } from "../lib/store";
import { usePageMeta } from "../lib/usePageMeta";
import { PAGES } from "../lib/seo";

const CATS = [
  ["", "All"],
  ["trousers", "Trousers"],
  ["hoodies", "Hoodies"],
  ["sets", "Gift sets"],
] as const;
const TITLES: Record<string, string> = { "": "Shop all", trousers: "Trousers", hoodies: "Hoodies", sets: "Gift sets" };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const c = params.get("c") ?? "";
  const e = params.get("e") ?? "";
  const sort = params.get("sort") ?? "";
  const { products, loading } = useCatalog();
  usePageMeta(e === "black" ? PAGES["/black-edition"] : TITLES[c] ? { ...PAGES["/shop"], title: TITLES[c] } : "/shop");

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true });
  };

  const list = useMemo(() => {
    const l = products.filter((p) => (!c || p.category === c) && (!e || p.edition === e));
    if (sort === "low") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [products, c, e, sort]);

  return (
    <div className="wrap" style={{ paddingBottom: "var(--section)" }}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> / <span>{TITLES[c] ?? "Shop"}</span>
      </nav>
      <header className="page-head">
        <h1 className="h2">{e === "black" ? "Black Edition" : TITLES[c] ?? "Shop all"}</h1>
        <p className="body">Heavyweight essentials and limited Black Edition pieces. Free delivery on orders over Rs. 10,000.</p>
      </header>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by category">
          {CATS.map(([v, l]) => (
            <button key={v} className="chip" aria-pressed={c === v} onClick={() => set("c", v)}>
              {l}
            </button>
          ))}
          <button className="chip" aria-pressed={e === "black"} onClick={() => set("e", e === "black" ? "" : "black")}>
            Black Edition
          </button>
        </div>
        <div className="toolbar-right">
          <span>{loading ? "Loading…" : `${list.length} product${list.length === 1 ? "" : "s"}`}</span>
          <label>
            <span className="sr-only">Sort by</span>
            <select className="select" value={sort} onChange={(ev) => set("sort", ev.target.value)}>
              <option value="">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>

      {!loading && !list.length && (
        <p className="muted">
          No products match these filters. <button className="text-link" style={{ border: 0 }} onClick={() => setParams({})}>Clear filters</button>
        </p>
      )}
      <div className="grid">
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} />
        ))}
      </div>
    </div>
  );
}
