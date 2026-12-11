import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import FauxQR from "../../components/ui/FauxQR.jsx";
import { getEventBySlug } from "../../data/eventDetails.js";
import { loadBooking, saveBooking, newOrderId } from "../../utils/booking.js";
import { calcTotals, PROMOS } from "../../utils/pricing.js";
import { useRemaining } from "../../utils/hooks.js";
import { dateParts, formatTaka, formatTime } from "../../utils/format.js";
import "./Checkout.css";

const METHODS = [
  { id: "bkash", label: "bKash" },
  { id: "nagad", label: "Nagad" },
  { id: "rocket", label: "Rocket" },
  { id: "card", label: "Card" },
];

const clean = (v) => v.replace(/\D/g, "").replace(/^(880|0)/, "");
const RULES = {
  name: (v) =>
    v.trim().split(/\s+/).filter(Boolean).length >= 2 && v.trim().length >= 4,
  phone: (v) => /^1[3-9]\d{8}$/.test(clean(v)),
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
};
const ERRORS = {
  name: "Enter your full name",
  phone: "Enter a valid mobile number, e.g. 1712345678",
  email: "Enter a valid email address",
};
const mmss = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function Field({
  id,
  label,
  value,
  onChange,
  onBlur,
  valid,
  error,
  prefix,
  ...rest
}) {
  return (
    <div className={`co-field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {valid && (
          <Icon
            name="check"
            size={16}
            strokeWidth={3}
            className="co-field__ok"
          />
        )}
      </label>
      <div className="co-field__box">
        {prefix && <span>{prefix}</span>}
        <input
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          {...rest}
        />
      </div>
      {error && (
        <p id={`${id}-err`} className="co-field__err" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Checkout() {
  const booking = useMemo(() => loadBooking(), []);
  const event = booking && getEventBySlug(booking.slug);
  if (!booking || !event || !booking.items?.length)
    return <Navigate to="/events" replace />;
  return <CheckoutView booking={booking} event={event} />;
}

function CheckoutView({ booking, event }) {
  const navigate = useNavigate();
  const left = useRemaining(booking.heldUntil);
  const expired = left <= 0;
  const pct = Math.max(0, Math.min(100, (left / (10 * 60 * 1000)) * 100));

  const [form, setForm] = useState({
    name: booking.holder || "",
    phone: booking.contact?.phone?.replace("+880", "") || "",
    email: booking.contact?.email || "",
  });
  const [touched, setTouched] = useState({});
  const [method, setMethod] = useState(booking.method || "bkash");
  const [codeInput, setCodeInput] = useState("");
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState("");
  const [agree, setAgree] = useState(false);
  const [agreeErr, setAgreeErr] = useState(false);
  const [busy, setBusy] = useState(false);

  const totals = calcTotals(booking.items, promo);
  const { day, month, weekday } = dateParts(event.startsAt);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const valid = (k) => RULES[k](form[k]);
  const err = (k) => (touched[k] && !valid(k) ? ERRORS[k] : "");

  const applyPromo = () => {
    const code = codeInput.trim().toUpperCase();
    if (PROMOS[code]) {
      setPromo(code);
      setPromoMsg("");
    } else {
      setPromo("");
      setPromoMsg(code ? "This code is not valid" : "Enter a code first");
    }
  };

  const pay = () => {
    const bad = ["name", "phone", "email"].find((k) => !valid(k));
    setTouched({ name: true, phone: true, email: true });
    if (bad) {
      document.getElementById(`co-${bad}`)?.focus();
      return;
    }
    if (!agree) {
      setAgreeErr(true);
      document.getElementById("co-agree")?.focus();
      return;
    }
    if (expired) return;
    setBusy(true);
    const id = newOrderId(event.startsAt);
    saveBooking({
      ...booking,
      promo,
      totals,
      method,
      holder: form.name.trim(),
      contact: { phone: `+880${clean(form.phone)}`, email: form.email.trim() },
      order: { id, placedAt: new Date().toISOString() },
    });
    // Later: POST /api/orders, then redirect to the payment gateway (SSLCommerz)
    // DEMO: a phone number ending in 0000 simulates a declined payment
    const demoFail = clean(form.phone).endsWith("0000");
    setTimeout(
      () => navigate(`/orders/${id}/pending${demoFail ? "?demo=fail" : ""}`),
      700,
    );
  };

  const itemsLine = booking.items
    .map((i) => `${i.qty} × ${i.name.toUpperCase()}`)
    .join("   ");

  return (
    <div className="co">
      <div
        className={`co-hold ${left < 60000 ? "is-low" : ""}`}
        role="timer"
        aria-live="off"
      >
        <p>
          {expired ? (
            "Your hold has expired"
          ) : (
            <>
              Your tickets are held for <b>{mmss(left)}</b>
            </>
          )}
        </p>
        <div className="co-hold__track">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      {expired ? (
        <section className="co-expired container">
          <h1>Time’s up.</h1>
          <p>
            We released your tickets so other fans can grab them. Pick them
            again and you’re back in.
          </p>
          <Link to={`/events/${event.slug}`} className="btn btn--dark">
            Back to event
          </Link>
        </section>
      ) : (
        <>
          <div className="co__main container">
            {/* ---------- ticket summary ---------- */}
            <article className="co-ticket" aria-label="Order summary">
              <div className="co-ticket__main">
                <h1>
                  {event.title} {dateParts(event.startsAt).year}
                </h1>
                <p className="co-ticket__meta">
                  {day} {month} • {weekday} • {formatTime(event.startsAt)} •{" "}
                  {event.venue}, {event.city}
                </p>
                <p className="co-ticket__items">{itemsLine}</p>
                <p className="co-ticket__holder">
                  Ticket holder: <b>{form.name || "—"}</b>
                  <i aria-hidden="true" />
                </p>
              </div>
              <div className="co-ticket__stub">
                <p>Total</p>
                <b key={totals.total}>{formatTaka(totals.total)}</b>
                <FauxQR size={92} seed={3} className="co-ticket__qr" />
                <small>Unlocks after payment</small>
              </div>
            </article>

            <div className="co-steps">
              {/* ---------- 01 details ---------- */}
              <section className="co-sec" aria-labelledby="co-h1">
                <h2 id="co-h1">
                  <span>01</span>Your details
                </h2>
                <div className="co-sec__body co-fields">
                  <Field
                    id="co-name"
                    label="Full name"
                    autoComplete="name"
                    value={form.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                    valid={valid("name")}
                    error={err("name")}
                    placeholder="Rafiul Hasan"
                  />
                  <Field
                    id="co-phone"
                    label="Phone"
                    prefix="+880"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={form.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    valid={valid("phone")}
                    error={err("phone")}
                    placeholder="1712345678"
                  />
                  <Field
                    id="co-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                    valid={valid("email")}
                    error={err("email")}
                    placeholder="you@email.com"
                  />
                </div>
              </section>

              {/* ---------- 02 payment ---------- */}
              <section className="co-sec" aria-labelledby="co-h2">
                <h2 id="co-h2">
                  <span>02</span>Payment method
                </h2>
                <div
                  className="co-sec__body co-methods"
                  role="radiogroup"
                  aria-labelledby="co-h2"
                >
                  {METHODS.map((m) => (
                    <label
                      key={m.id}
                      className={`co-method ${method === m.id ? "is-on" : ""}`}
                    >
                      <input
                        type="radio"
                        name="method"
                        value={m.id}
                        checked={method === m.id}
                        onChange={() => setMethod(m.id)}
                      />
                      {method === m.id && (
                        <span className="co-method__tick">
                          <Icon name="check" size={16} strokeWidth={3.5} />
                        </span>
                      )}
                      {m.id === "card" ? (
                        <Icon name="card" size={40} strokeWidth={1.6} />
                      ) : (
                        <em
                          className={`co-method__logo co-method__logo--${m.id}`}
                        >
                          {m.label}
                        </em>
                      )}
                      <span>{m.label}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* ---------- 03 promo ---------- */}
              <section className="co-sec" aria-labelledby="co-h3">
                <h2 id="co-h3">
                  <span>03</span>Promo code
                </h2>
                <div className="co-sec__body">
                  <div className="co-promo">
                    <Icon name="scissors" size={22} />
                    <label htmlFor="co-code">Have a code?</label>
                    <input
                      id="co-code"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                      placeholder="TAPNEW"
                      autoCapitalize="characters"
                    />
                    <button
                      type="button"
                      className="btn btn--dark"
                      onClick={applyPromo}
                    >
                      Apply
                    </button>
                    {promo && totals.discount > 0 && (
                      <span key={promo} className="co-promo__ok">
                        -{formatTaka(totals.discount)} applied
                      </span>
                    )}
                    {promoMsg && (
                      <span className="co-promo__bad" role="alert">
                        {promoMsg}
                      </span>
                    )}
                  </div>
                </div>
              </section>

              {/* ---------- 04 review ---------- */}
              <section className="co-sec" aria-labelledby="co-h4">
                <h2 id="co-h4">
                  <span>04</span>Review
                </h2>
                <div className="co-sec__body">
                  <dl className="co-sum">
                    <div>
                      <dt>Subtotal</dt>
                      <i />
                      <dd>{formatTaka(totals.subtotal)}</dd>
                    </div>
                    <div>
                      <dt>Service fee</dt>
                      <i />
                      <dd>{formatTaka(totals.fee)}</dd>
                    </div>
                    {totals.discount > 0 && (
                      <div className="is-promo">
                        <dt>Promo {promo}</dt>
                        <i />
                        <dd>-{formatTaka(totals.discount)}</dd>
                      </div>
                    )}
                    <div className="co-sum__total">
                      <dt>Total</dt>
                      <i />
                      <dd key={totals.total}>{formatTaka(totals.total)}</dd>
                    </div>
                  </dl>
                  <label
                    className={`co-agree ${agreeErr && !agree ? "has-error" : ""}`}
                  >
                    <input
                      id="co-agree"
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => {
                        setAgree(e.target.checked);
                        setAgreeErr(false);
                      }}
                    />
                    <span className="co-agree__box">
                      {agree && (
                        <Icon name="check" size={18} strokeWidth={3.5} />
                      )}
                    </span>
                    <span>
                      I agree to the{" "}
                      <a href="#terms">Terms &amp; Refund Policy</a>
                    </span>
                  </label>
                  {agreeErr && !agree && (
                    <p className="co-field__err" role="alert">
                      Please accept the terms to continue
                    </p>
                  )}
                </div>
              </section>
            </div>

            <p className="co-secured">
              <Icon name="lock" size={16} /> Secured by SSLCommerz • Instant
              e-ticket via SMS &amp; email
            </p>
          </div>

          <div className="co-bar on-dark">
            <div className="co-bar__in container">
              <Link to={`/events/${event.slug}`} className="co-bar__back">
                <Icon name="arrow" size={18} className="flip" /> Back to event
              </Link>
              <p className="co-bar__total">
                <small>Total</small>
                <b key={totals.total}>{formatTaka(totals.total)}</b>
              </p>
              <button
                type="button"
                className={`co-bar__pay ${busy ? "is-busy" : ""}`}
                onClick={pay}
                disabled={busy}
              >
                {busy ? (
                  "Processing"
                ) : (
                  <>
                    Pay {formatTaka(totals.total)}{" "}
                    <Icon name="arrow" size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
