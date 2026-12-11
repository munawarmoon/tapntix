import { useState } from "react";
import Icon from "../../components/ui/Icon.jsx";
import InfoHead from "./InfoHead.jsx";
import { isEmail } from "../../utils/validate.js";
import "./Info.css";

const TOPICS = [
  "Booking help",
  "Payment problem",
  "Refund request",
  "Organiser enquiry",
  "Something else",
];
const EMPTY = { name: "", email: "", topic: TOPICS[0], order: "", message: "" };

export default function Contact() {
  const [f, setF] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const rules = {
    name: (v) => v.trim().length >= 2,
    email: (v) => isEmail(v.trim()),
    message: (v) => v.trim().length >= 10,
  };
  const errors = {
    name: "Enter your name",
    email: "Enter a valid email address",
    message: "Tell us a little more (at least 10 characters)",
  };
  const bad = (k) => touched[k] && !rules[k](f[k]);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const submit = (e) => {
    e.preventDefault();
    const first = Object.keys(rules).find((k) => !rules[k](f[k]));
    setTouched({ name: true, email: true, message: true });
    if (first) {
      document.getElementById(`ct-${first}`)?.focus();
      return;
    }
    setBusy(true);
    // Later: POST /api/contact
    setTimeout(() => {
      setBusy(false);
      setSent(true);
    }, 700);
  };

  const again = () => {
    setF(EMPTY);
    setTouched({});
    setSent(false);
  };

  return (
    <div className="info">
      <InfoHead
        kicker="Contact"
        line1="Talk to"
        line2="us."
        lead="Stuck on a booking or a payment? Send us a message and quote your order number if you have one."
      />

      <div className="info__block container ct">
        <aside className="ct-side" aria-label="Other ways to reach us">
          <div className="ct-box">
            <Icon name="user" size={22} />
            <h3>Email</h3>
            <p>
              <a href="mailto:support@tapntix.com">support@tapntix.com</a>
            </p>
          </div>
          <div className="ct-box">
            <Icon name="clock" size={22} />
            <h3>Support hours</h3>
            <p>
              Every day, 9:00 AM – 10:00 PM (Dhaka time). On event days we stay
              online until the last gate closes.
            </p>
          </div>
          <div className="ct-box">
            <Icon name="pin" size={22} />
            <h3>Office</h3>
            <p>Dhaka, Bangladesh</p>
          </div>
          <p className="ct-hint">
            Money taken but no ticket? Please don’t pay again. Check{" "}
            <b>My Tickets</b> first, or message us with your order number.
          </p>
        </aside>

        <section className="ct-form-wrap" aria-label="Contact form">
          {sent ? (
            <div className="ct-sent" role="status">
              <span className="ct-sent__tick">
                <Icon name="check" size={34} strokeWidth={3.5} />
              </span>
              <h2>Message sent.</h2>
              <p>
                Thanks, {f.name.trim().split(" ")[0]}. We will reply to{" "}
                <b>{f.email.trim()}</b> within 24 hours.
              </p>
              <button
                type="button"
                className="btn btn--outline"
                onClick={again}
              >
                Send another
              </button>
            </div>
          ) : (
            <form className="ct-form" onSubmit={submit} noValidate>
              <div className="ct-row">
                <div className={`info-field ${bad("name") ? "has-error" : ""}`}>
                  <label htmlFor="ct-name">Your name</label>
                  <input
                    id="ct-name"
                    autoComplete="name"
                    value={f.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                    aria-invalid={bad("name")}
                  />
                  {bad("name") && (
                    <p className="info-field__err" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div
                  className={`info-field ${bad("email") ? "has-error" : ""}`}
                >
                  <label htmlFor="ct-email">Email</label>
                  <input
                    id="ct-email"
                    type="email"
                    autoComplete="email"
                    value={f.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                    aria-invalid={bad("email")}
                  />
                  {bad("email") && (
                    <p className="info-field__err" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="ct-row">
                <div className="info-field">
                  <label htmlFor="ct-topic">Topic</label>
                  <select id="ct-topic" value={f.topic} onChange={set("topic")}>
                    {TOPICS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="info-field">
                  <label htmlFor="ct-order">
                    Order number <small>(optional)</small>
                  </label>
                  <input
                    id="ct-order"
                    placeholder="TPX-123456"
                    value={f.order}
                    onChange={set("order")}
                  />
                </div>
              </div>

              <div
                className={`info-field ${bad("message") ? "has-error" : ""}`}
              >
                <label htmlFor="ct-message">Message</label>
                <textarea
                  id="ct-message"
                  rows={5}
                  value={f.message}
                  onChange={set("message")}
                  onBlur={blur("message")}
                  aria-invalid={bad("message")}
                />
                {bad("message") && (
                  <p className="info-field__err" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className={`ct-submit ${busy ? "is-busy" : ""}`}
                disabled={busy}
              >
                {busy ? (
                  "Sending"
                ) : (
                  <>
                    Send message <Icon name="arrow" size={20} />
                  </>
                )}
              </button>
              <p className="ct-demo">
                Demo form. Messages are not sent anywhere yet.
              </p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
