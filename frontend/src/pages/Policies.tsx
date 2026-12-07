import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { CONTACT } from "../lib/contact";
import { money } from "../lib/store";
import { ACCOUNT_URL, DELIVERY } from "../lib/wp";
import { usePageMeta } from "../lib/usePageMeta";

/**
 * Delivery, Returns, Privacy and Terms.
 * Starting templates written to match how the store works today
 * (cash on delivery, Pakistan only, 14-day returns). Review before launch.
 */
const UPDATED = "7 December 2026";

const reach = (
  <>
    <Link to="/contact">contact form</Link>, WhatsApp on <a href={`https://wa.me/${CONTACT.phoneDigits}`} target="_blank" rel="noopener noreferrer">{CONTACT.phone}</a> or
    email at <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
  </>
);

type Policy = { slug: string; nav: string; title: string; intro: string; sections: [string, ReactNode][] };

export const POLICIES: Policy[] = [
  {
    slug: "delivery",
    nav: "Delivery",
    title: "Delivery",
    intro: "We deliver across Pakistan, with cash on delivery on every order.",
    sections: [
      ["Delivery times", <p>Orders are usually delivered within 3–5 working days. Remote areas can take a little longer. Working days are Monday to Saturday, excluding public holidays.</p>],
      [
        "Delivery charges",
        <ul>
          <li>Standard delivery: {money(DELIVERY.fee)}</li>
          <li>Free delivery on orders over {money(DELIVERY.freeOver)}. It's applied automatically at checkout.</li>
        </ul>,
      ],
      ["Cash on delivery", <p>You pay in cash when your order arrives. We may call to confirm your order before we send it, and the courier will call before delivering. Please keep the exact amount ready.</p>],
      [
        "Following your order",
        <p>
          You'll get an order confirmation by email. If you created an account at checkout, you can see your orders under{" "}
          {ACCOUNT_URL ? <a href={`${ACCOUNT_URL}orders/`}>My account</a> : "My account"}. For anything else, reach us through our {reach} with your order number.
        </p>,
      ],
      ["If you're not available", <p>The courier will try to reach you by phone. If the parcel can't be delivered, it comes back to us and we'll get in touch to arrange delivery again.</p>],
      ["Damaged or wrong items", <p>Please check your parcel when it arrives. If anything is damaged or isn't what you ordered, contact us as soon as possible with your order number and a photo, and we'll put it right.</p>],
      ["Black Edition", <p>Black Edition pieces are delivered in their rigid presentation box with an edition card.</p>],
    ],
  },
  {
    slug: "returns",
    nav: "Returns & exchanges",
    title: "Returns & exchanges",
    intro: "Not the right fit? Unworn pieces can be returned or exchanged within 14 days of delivery.",
    sections: [
      [
        "What can be returned",
        <ul>
          <li>Pieces returned within 14 days of delivery.</li>
          <li>Unworn and unwashed, with all tags attached and in the original packaging.</li>
          <li>Black Edition pieces in their presentation box, with the edition card.</li>
        </ul>,
      ],
      ["Size exchanges", <p>We'll swap your piece for another size, subject to availability. Black Edition runs are limited, so some sizes may sell out.</p>],
      [
        "How to start a return",
        <ol>
          <li>Reach us through our {reach} with your order number, and tell us whether you'd like an exchange or a refund.</li>
          <li>We'll confirm your return and let you know how to send it back.</li>
          <li>Pack the piece securely with all tags attached.</li>
        </ol>,
      ],
      ["Return delivery", <p>If a piece is faulty or we sent the wrong item, we cover the return delivery. For exchanges and change-of-mind returns, the return delivery is paid by you.</p>],
      [
        "Refunds",
        <p>
          Orders are paid cash on delivery, so refunds are made by bank transfer or mobile wallet (such as JazzCash or Easypaisa) once we've received and checked your return. We aim to
          process refunds within 7 working days of receiving the piece. The original delivery charge is refunded only if the piece was faulty or wrong.
        </p>,
      ],
    ],
  },
  {
    slug: "privacy",
    nav: "Privacy policy",
    title: "Privacy policy",
    intro: "This policy explains what personal information JINN collects, why we collect it and how we look after it.",
    sections: [
      [
        "What we collect",
        <ul>
          <li><strong>When you order:</strong> your name, phone number, email address, delivery address and order details.</li>
          <li><strong>When you contact us:</strong> your name, email address, and any phone number, order number and message you send.</li>
          <li><strong>When you join our list:</strong> your email address.</li>
        </ul>,
      ],
      [
        "How we use it",
        <ul>
          <li>To confirm, deliver and support your orders, including returns and exchanges.</li>
          <li>To reply to your messages.</li>
          <li>To send news about new releases, only if you joined our list. You can unsubscribe at any time.</li>
          <li>To keep our store secure and meet our legal obligations.</li>
        </ul>,
      ],
      [
        "Who we share it with",
        <p>
          We share your name, phone number and address with our delivery partners so they can deliver your order. Our website and order data are stored with hosting providers that work on
          our behalf. We don't sell your personal information.
        </p>,
      ],
      [
        "Cookies and your bag",
        <p>
          The shop remembers your bag in your browser's storage on your device. The checkout and account pages use cookies that are needed to keep your cart and log you in. We don't use
          advertising cookies.
        </p>,
      ],
      ["How long we keep it", <p>We keep order records for as long as we need them for deliveries, returns, accounting and the law. Messages and list sign-ups are kept until they're no longer needed or you ask us to delete them.</p>],
      ["Your choices", <p>You can ask us for a copy of your information, or ask us to correct or delete it. Reach us through our {reach}.</p>],
      ["Changes", <p>We may update this policy. The date at the top shows when it last changed.</p>],
    ],
  },
  {
    slug: "terms",
    nav: "Terms & conditions",
    title: "Terms & conditions",
    intro: "These terms apply when you use the JINN website and buy from us. By placing an order, you agree to them.",
    sections: [
      [
        "Orders",
        <p>
          After you place an order, you'll get a confirmation by email. We may call to confirm cash-on-delivery orders, and we may cancel an order we can't confirm. Black Edition pieces
          are made in limited numbers and are sold while stock lasts.
        </p>,
      ],
      [
        "Prices and payment",
        <p>
          Prices are in Pakistani rupees (Rs.). Delivery charges are shown at checkout before you place your order. Payment is cash on delivery. We may change prices at any time, but
          changes don't affect orders already placed. If a price is clearly wrong because of an error, we'll contact you before sending your order.
        </p>,
      ],
      ["Products", <p>We show our pieces as accurately as we can, but colours can look slightly different on different screens. Size guide measurements are approximate.</p>],
      [
        "Delivery and returns",
        <p>
          See our <Link to="/delivery">delivery</Link> and <Link to="/returns">returns &amp; exchanges</Link> pages.
        </p>,
      ],
      ["Our brand", <p>The JINN name, logo, designs and photography belong to JINN. Please don't use them without our permission.</p>],
      ["Your rights", <p>Nothing in these terms limits the rights you have under the consumer protection laws of Pakistan. We aren't responsible for delays caused by events outside our control.</p>],
      ["Governing law", <p>These terms are governed by the laws of Pakistan.</p>],
      ["Contact", <p>Questions about these terms? Reach us through our {reach}.</p>],
    ],
  },
];

export default function PolicyPage({ slug }: { slug: string }) {
  const p = POLICIES.find((x) => x.slug === slug)!;
  usePageMeta(`/${slug}`);

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>{p.title}</span></nav>
      <header className="page-head">
        <p className="label muted">Help</p>
        <h1 className="display" style={{ margin: "10px 0 0" }}>{p.title}</h1>
        <p className="body">{p.intro}</p>
        <p className="policy-date">Last updated {UPDATED}</p>
      </header>

      <div className="policy">
        <nav className="policy-nav" aria-label="Policies">
          {POLICIES.map((x) => (
            <NavLink key={x.slug} to={`/${x.slug}`}>{x.nav}</NavLink>
          ))}
          <NavLink to="/contact">Contact us</NavLink>
        </nav>
        <article className="prose">
          {p.sections.map(([h, body]) => (
            <section key={h}>
              <h2>{h}</h2>
              {body}
            </section>
          ))}
          <div className="policy-help">
            <p>Still have a question?</p>
            <Link to="/contact" className="btn">Contact us</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
