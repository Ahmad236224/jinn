import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowIcon, ChatIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon } from "../components/Icons";
import { CONTACT, TOPICS } from "../lib/contact";
import { ACCOUNT_URL, sendContact, type ContactMessage } from "../lib/wp";
import { FAQ } from "./Home";
import { usePageMeta } from "../lib/usePageMeta";

const EMPTY: ContactMessage = { name: "", email: "", phone: "", order: "", topic: TOPICS[0], message: "", website: "" };
type Field = keyof ContactMessage;
type Errors = Partial<Record<Field, string>>;

function validate(f: ContactMessage): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.trim() && !/^\+?[\d\s-]{7,}$/.test(f.phone.trim())) e.phone = "Please enter a valid phone number.";
  if (f.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 characters).";
  return e;
}

export default function Contact() {
  usePageMeta("/contact");
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "preview" | "error">("idle");
  const [fail, setFail] = useState("");

  const set = (k: Field) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    setState("sending");
    try {
      setState(await sendContact(f));
    } catch (err) {
      setFail(err instanceof Error ? err.message : "Your message couldn't be sent. Please try again.");
      setState("error");
    }
  };

  const reset = () => {
    setF(EMPTY);
    setState("idle");
  };

  const input = (k: Field, label: string, props: { type?: string; optional?: boolean; autoComplete?: string; inputMode?: "tel" | "email" | "text"; full?: boolean } = {}) => (
    <div className={`field ${props.full ? "full" : ""}`}>
      <label htmlFor={`c-${k}`}>
        {label} {props.optional && <small>(optional)</small>}
      </label>
      <input
        id={`c-${k}`}
        className="input"
        type={props.type ?? "text"}
        value={f[k]}
        onChange={set(k)}
        autoComplete={props.autoComplete}
        inputMode={props.inputMode}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `c-${k}-err` : undefined}
      />
      {errors[k] && <span className="field-err" id={`c-${k}-err`}>{errors[k]}</span>}
    </div>
  );

  const firstName = f.name.trim().split(/\s+/)[0];

  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <span>Contact</span></nav>
        <header className="page-head">
          <p className="label muted">Contact</p>
          <h1 className="display" style={{ margin: "10px 0 0" }}>We're here to help.</h1>
          <p className="body">Questions about an order, sizing or Black Edition? Send us a message, or reach us by phone or WhatsApp. {CONTACT.replyTime}</p>
        </header>

        <div className="contact">
          <aside className="contact-info" aria-label="Contact details">
            <div className="ci">
              <span className="ci-icon"><MailIcon /></span>
              <div>
                <span className="label">Email</span>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </div>
            </div>
            <div className="ci">
              <span className="ci-icon"><PhoneIcon /></span>
              <div>
                <span className="label">Call us</span>
                <a href={`tel:+${CONTACT.phoneDigits}`}>{CONTACT.phone}</a>
              </div>
            </div>
            <div className="ci">
              <span className="ci-icon"><ChatIcon /></span>
              <div>
                <span className="label">WhatsApp</span>
                <a href={`https://wa.me/${CONTACT.phoneDigits}`} target="_blank" rel="noopener noreferrer">Chat with us</a>
              </div>
            </div>
            <div className="ci">
              <span className="ci-icon"><ClockIcon /></span>
              <div>
                <span className="label">Hours</span>
                <strong>{CONTACT.hours}</strong>
              </div>
            </div>
            <div className="ci">
              <span className="ci-icon"><PinIcon /></span>
              <div>
                <span className="label">Based in</span>
                <strong>{CONTACT.city}</strong>
                <small>Delivering across Pakistan</small>
              </div>
            </div>

            <div className="contact-help">
              <p className="label muted">Quick help</p>
              <div className="chips">
                <Link className="chip" to="/delivery">Delivery</Link>
                <Link className="chip" to="/returns">Returns</Link>
                <Link className="chip" to="/about#care">Size guide</Link>
                <a className="chip" href="#faq">FAQs</a>
                {ACCOUNT_URL && <a className="chip" href={`${ACCOUNT_URL}orders/`}>Track an order</a>}
              </div>
            </div>
          </aside>

          <div className="contact-card">
            {state === "sent" || state === "preview" ? (
              <div className="sent" role="status">
                <span className="sent-icon" aria-hidden>✓</span>
                <h2 className="h3">Thank you{firstName ? `, ${firstName}` : ""}.</h2>
                {state === "sent" ? (
                  <p className="body">Your message has been sent. {CONTACT.replyTime}</p>
                ) : (
                  <p className="body">This is a test version of the site, so messages aren't delivered yet. The form will start working when the store goes fully live.</p>
                )}
                <button className="btn btn-ghost" type="button" onClick={reset}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="h3" style={{ marginBottom: 6 }}>Send us a message</h2>
                <p className="body muted" style={{ marginBottom: 22, fontSize: 15 }}>Fields marked optional can be left empty.</p>
                {state === "error" && <p className="form-alert" role="alert">{fail}</p>}
                <div className="form-grid">
                  {input("name", "Name", { autoComplete: "name" })}
                  {input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
                  {input("phone", "Phone", { type: "tel", optional: true, autoComplete: "tel", inputMode: "tel" })}
                  {input("order", "Order number", { optional: true })}
                  <div className="field full">
                    <label htmlFor="c-topic">Topic</label>
                    <select id="c-topic" className="input" value={f.topic} onChange={set("topic")}>
                      {TOPICS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="field full">
                    <label htmlFor="c-message">Message</label>
                    <textarea
                      id="c-message"
                      className="input"
                      rows={6}
                      value={f.message}
                      onChange={set("message")}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "c-message-err" : undefined}
                    />
                    {errors.message && <span className="field-err" id="c-message-err">{errors.message}</span>}
                  </div>
                  {/* Spam trap: hidden from people, bots fill it in. */}
                  <div className="hp" aria-hidden>
                    <label htmlFor="c-website">Website</label>
                    <input id="c-website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
                  </div>
                </div>
                <div className="form-foot">
                  <p>We only use your details to reply to you.</p>
                  <button className="btn" type="submit" disabled={state === "sending"}>
                    {state === "sending" ? "Sending…" : <>Send message <ArrowIcon /></>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <FAQ contactLink={false} />
    </>
  );
}
