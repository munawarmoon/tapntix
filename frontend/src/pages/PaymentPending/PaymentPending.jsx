import { useEffect, useMemo, useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import FauxQR from "../../components/ui/FauxQR.jsx";
import { getEventBySlug } from "../../data/eventDetails.js";
import { loadBooking, saveBooking } from "../../utils/booking.js";
import { useNow } from "../../utils/hooks.js";
import { dateParts, formatTaka, formatTime } from "../../utils/format.js";
import "./PaymentPending.css";

const METHOD = {
  bkash: "BKASH",
  nagad: "NAGAD",
  rocket: "ROCKET",
  card: "CARD",
};
const CONFIRM_AFTER_MS = 12000; // demo only

const stamp = (iso) => {
  const d = new Date(iso);
  const p = dateParts(iso);
  return `${d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}, ${p.day} ${p.month}`;
};

/**
 * DEMO: pretends the gateway confirms after a few seconds.
 * Replace the effect with polling: GET /api/orders/:id every 5s until status === 'paid'.
 */
function useOrderStatus(orderId) {
  const [status, setStatus] = useState("confirming"); // 'confirming' | 'issued'
  const [checkedAt, setCheckedAt] = useState(() => Date.now());
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const demoFail = params.get("demo") === "fail";
  useEffect(() => {
    // DEMO: ?demo=fail sends you to the "payment declined" page after 4s
    const t = demoFail
      ? setTimeout(
          () => navigate(`/orders/${orderId}/failed`, { replace: true }),
          4000,
        )
      : setTimeout(() => setStatus("issued"), CONFIRM_AFTER_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);
  return { status, checkedAt, checkNow: () => setCheckedAt(Date.now()) };
}

export default function PaymentPending() {
  const { orderId } = useParams();
  const booking = useMemo(() => loadBooking(), []);
  const event = booking && getEventBySlug(booking.slug);
  if (!booking?.order || booking.order.id !== orderId || !event)
    return <Navigate to="/events" replace />;
  return <PendingView booking={booking} event={event} />;
}

function PendingView({ booking, event }) {
  const { order, items, totals } = booking;
  const { status, checkedAt, checkNow } = useOrderStatus(order.id);
  const now = useNow(1000);
  const done = status === "issued";
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    if (done) saveBooking({ ...booking, order: { ...order, status: "paid" } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const shortId = `TPX-${order.id.split("-").pop()}`;
  const ago = Math.max(0, Math.round((now - checkedAt) / 1000));
  const d = dateParts(event.startsAt);
  const left = Math.max(0, new Date(event.startsAt).getTime() - now);
  const cd = {
    d: Math.floor(left / 86400000),
    h: Math.floor((left % 86400000) / 3600000),
    m: Math.floor((left % 3600000) / 60000),
  };
  const received = new Date(
    new Date(order.placedAt).getTime() + 45000,
  ).toISOString();

  const steps = [
    { label: "Order placed", time: stamp(order.placedAt), state: "done" },
    { label: "Payment received", time: stamp(received), state: "done" },
    { label: "Confirming", state: done ? "done" : "active" },
    { label: "Tickets issued", state: done ? "done" : "todo" },
  ];
  const progress = done ? 100 : 66;

  const recheck = () => {
    setSpin(true);
    checkNow();
    setTimeout(() => setSpin(false), 700);
  };

  return (
    <div className={`pp ${done ? "is-done" : ""}`}>
      <div className="pp-banner" role="status">
        <p>
          {done
            ? "Payment confirmed • Your tickets are ready"
            : "Confirming your payment • Please don’t close this page"}
        </p>
        <div className="pp-banner__track">
          <i style={{ width: done ? "100%" : undefined }} />
        </div>
      </div>

      <div className="pp__head container">
        <h1 className="pp-title">
          {done ? (
            <>
              You’re
              <br />
              in.
            </>
          ) : (
            <>
              Almost
              <br />
              there
              <span className="pp-dots" aria-hidden="true">
                <i>.</i>
                <i>.</i>
                <i>.</i>
              </span>
            </>
          )}
        </h1>
        <p className="pp-order">
          Order #{order.id}
          <br />
          {METHOD[booking.method] || "ONLINE"} • {formatTaka(totals.total)}
        </p>
      </div>

      {/* ---------- ticket stack ---------- */}
      <div className="pp-stack container" aria-hidden={false}>
        <div
          className="pp-card pp-card--ghost pp-card--g2"
          aria-hidden="true"
        />
        <div
          className="pp-card pp-card--ghost pp-card--g1"
          aria-hidden="true"
        />
        <article className="pp-card pp-card--front" aria-label="Your ticket">
          {!done && <i className="pp-scan" aria-hidden="true" />}
          <div className="pp-card__main">
            <h2>
              {event.title} {d.year}
            </h2>
            <p className="pp-card__meta">
              {d.day} {d.month} • {d.weekday} • {formatTime(event.startsAt)} •{" "}
              {event.venue}, {event.city}
            </p>
            <p className="pp-card__items">
              {items.map((i) => `${i.qty} × ${i.name}`).join("   ")}
            </p>
            <p className="pp-card__holder">Holder: {booking.holder}</p>
            <span
              key={status}
              className={`pp-stamp ${done ? "pp-stamp--ok" : ""}`}
            >
              {done ? "Confirmed" : "Pending"}
            </span>
          </div>
          <div className="pp-card__stub">
            <div className="pp-qr">
              <FauxQR size={104} seed={9} className={done ? "" : "is-blur"} />
              {!done && <span className="pp-spinner" aria-hidden="true" />}
            </div>
            <small>{done ? "Ready to scan" : "Generating"}</small>
          </div>
        </article>
      </div>

      {/* ---------- progress ---------- */}
      <ol className="pp-steps container" aria-label="Order progress">
        <li className="pp-steps__line" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </li>
        {steps.map((s) => (
          <li
            key={s.label}
            className={`pp-step is-${s.state}`}
            aria-current={s.state === "active" ? "step" : undefined}
          >
            <span className="pp-step__box">
              {s.state === "done" ? (
                <Icon name="check" size={20} strokeWidth={3.5} />
              ) : s.state === "active" ? (
                <span className="pp-step__spin" />
              ) : null}
            </span>
            <b>{s.label}</b>
            {s.time && <small>{s.time}</small>}
          </li>
        ))}
      </ol>

      {/* ---------- info ---------- */}
      <div className="pp-info container">
        <section>
          <span>01</span>
          <div>
            <h3>This usually takes under a minute</h3>
            <p>The page will update automatically.</p>
          </div>
        </section>
        <section>
          <span>02</span>
          <div>
            <h3>Money deducted but no ticket?</h3>
            <p>
              Don’t pay again. Your tickets will appear in My Tickets once
              confirmed, or the amount will be refunded within 7 days.
            </p>
          </div>
        </section>
        <section>
          <span>03</span>
          <div>
            <h3>Need help?</h3>
            <p>Quote order #{shortId} to support@tapntix.com.</p>
          </div>
        </section>
      </div>

      <div className="pp-actions container">
        <button type="button" className="pp-btn" onClick={recheck}>
          Check status{" "}
          <Icon
            name="refresh"
            size={22}
            className={spin ? "is-spinning" : ""}
          />
        </button>
        <Link
          to="/my-tickets"
          className={`pp-btn ${done ? "pp-btn--hot" : ""}`}
        >
          Go to My Tickets <Icon name="arrow" size={22} />
        </Link>
      </div>
      <p className="pp-checked" aria-live="polite">
        Last checked {ago < 2 ? "just now" : `${ago} seconds ago`}
      </p>

      <section className="pp-see on-dark">
        <p className="pp-see__big" aria-hidden="true">
          See you at {event.venue}
        </p>
        <h2 className="sr-only">See you at {event.venue}</h2>
        <p className="pp-see__cd">
          {cd.d} days : {String(cd.h).padStart(2, "0")} hrs :{" "}
          {String(cd.m).padStart(2, "0")} min
        </p>
      </section>
    </div>
  );
}
