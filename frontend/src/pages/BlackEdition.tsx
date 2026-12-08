import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import { ProductGrid, Reveal } from "../components/Chrome";
import { ArrowIcon, BoxIcon, CashIcon, StarIcon } from "../components/Icons";
import { img } from "../lib/catalog";
import { shot } from "../lib/shoot";
import { usePageMeta } from "../lib/usePageMeta";

/**
 * Black Edition — the premium capsule page.
 * 80% black surfaces, 15% white logo + information, 5% silver (seals, icons, hairlines). p.18 / p.28
 */
export default function BlackEdition() {
  usePageMeta("/black-edition");
  return (
    <>
      <section className="be-hero">
        <div className="be-hero-copy">
          <Logo className="logo-be" title="JINN" />
          <p className="label seal">Black Edition · Capsule 01</p>
          <h1 className="display">Every detail has purpose.</h1>
          <p className="body">
            Our most considered pieces, made in limited numbered runs. Deep matte fabrics, tonal stitching and silver-foil finishes — presented in a rigid gift box.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            <a href="#pieces" className="btn">Shop the capsule</a>
            <a href="#presentation" className="btn btn-ghost">The presentation</a>
          </div>
        </div>
        <div className="be-hero-media">
          <img src={shot("3533", "lg")} alt="Model in a black JINN hoodie against a dark wall" fetchPriority="high" style={{ objectPosition: "50% 25%" }} />
        </div>
      </section>

      <section className="be-points" aria-label="What makes Black Edition different">
        {[
          { icon: <StarIcon />, t: "Numbered pieces", d: "Each piece is produced in a limited run and individually numbered." },
          { icon: <BoxIcon />, t: "Gift-ready", d: "Rigid matte box, silver seal, tissue wrap and edition card." },
          { icon: <CashIcon />, t: "Cash on delivery", d: "Pay when your box arrives. Easy 14-day returns." },
        ].map((p) => (
          <div className="be-point" key={p.t}>
            {p.icon}
            <div>
              <strong>{p.t}</strong>
              <span>{p.d}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="wrap section" id="pieces" style={{ scrollMarginTop: "var(--header)" }}>
        <div className="section-head">
          <div>
            <h2 className="h2">The capsule</h2>
            <p className="body">Limited quantities. Once a run sells out, it won't return.</p>
          </div>
        </div>
        <ProductGrid filter={(p) => p.edition === "black"} cols={3} />
      </section>

      <section className="wrap" id="presentation" style={{ paddingBottom: "var(--section)", scrollMarginTop: "var(--header)" }}>
        <div className="box-block">
          <Reveal>
            <img src={img("box-black.jpg")} alt="Matte black JINN Black Edition box with silver seal" loading="lazy" />
          </Reveal>
          <Reveal d={120}>
            <p className="label seal">The presentation</p>
            <h2 className="h2" style={{ marginTop: 12 }}>Arrives ready to give.</h2>
            <ul className="box-list">
              <li>Rigid matte-black box with silver seal</li>
              <li>Tissue-wrapped garment and numbered edition card</li>
              <li>Matte black hang tag and edition shopping bag</li>
            </ul>
            <a href="#pieces" className="text-link">Shop the capsule <ArrowIcon /></a>
          </Reveal>
        </div>
      </section>

      <section className="wrap section center" style={{ borderTop: "1px solid var(--line)" }}>
        <p className="label muted">Looking for everyday pieces?</p>
        <h2 className="h2" style={{ margin: "12px 0 24px" }}>Explore the core collection.</h2>
        <Link to="/shop?e=core" className="btn btn-ghost">Shop core collection</Link>
      </section>
    </>
  );
}
