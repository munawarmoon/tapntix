import { useMemo } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import { getEventBySlug } from "../../data/eventDetails.js";
import { loadBooking, saveBooking } from "../../utils/booking.js";
import { useRemaining } from "../../utils/hooks.js";
import { formatTaka } from "../../utils/format.js";
import { dateParts } from "../../utils/format.js";
import "./PaymentFailed.css";

const LABEL = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  card: "Card",
};
const mmss = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export default function PaymentFailed() {
  const { orderId } = useParams();
  const booking = useMemo(() => loadBooking(), []);
  const event = booking && getEventBySlug(booking.slug);
  if (!booking?.order || booking.order.id !== orderId || !event)
    return <Navigate to="/events" replace />;
  return <FailedView booking={booking} event={event} />;
}

function FailedView({ booking, event }) {
  const navigate = useNavigate();
  const left = useRemaining(booking.heldUntil);
  const expired = left <= 0;
  const pct = Math.min(100, (left / 600000) * 100);
  const failed = booking.method || "bkash";
  const others = ["nagad", "rocket", "card", "bkash"]
    .filter((m) => m !== failed)
    .slice(0, 3);
  const shortId = `TPX-${booking.order.id.split("-").pop()}`;

  const retry = (method) => {
    saveBooking({ ...booking, method, order: undefined });
    navigate("/checkout");
  };

  return (
    <div className="pf">
      <div className="pf-banner" role="alert">
        Payment not completed • You were not charged
      </div>

      <div className="pf__head container">
        <h1 className="pf-title">
          <span>Payment</span>
          <span className="pf-title__strike">
            Declined
            <i aria-hidden="true" />.
          </span>
        </h1>
        <p className="pf-order">
          Order #{booking.order.id}
          <br />
          {(LABEL[failed] || "").toUpperCase()} •{" "}
          {formatTaka(booking.totals.total)}
        </p>
      </div>

      {/* torn ticket */}
      <div
        className="pf-torn container"
        role="img"
        aria-label={`Ticket for ${event.title} was not issued`}
      >
        <div className="pf-torn__half pf-torn__half--l">
          <h2>
            {event.title} {dateParts(event.startsAt).year}
          </h2>
          <p>{booking.items.map((i) => `${i.qty} × ${i.name}`).join("   ")}</p>
          <div className="pf-torn__row">
            <i />
            <span>Not issued</span>
          </div>
          <span className="pf-stamp">Failed</span>
        </div>
        <div className="pf-torn__half pf-torn__half--r" />
        <i className="pf-torn__cut" aria-hidden="true">
          <Icon name="scissors" size={26} strokeWidth={2.4} />
        </i>
      </div>

      <div className="pf__body container">
        <p className="pf-why">
          <b>What happened:</b> Insufficient balance or the payment was
          cancelled.
        </p>

        <div className="pf-hold" role="timer">
          {expired ? (
            <p>Your hold has expired</p>
          ) : (
            <p>
              Your tickets are still held for <b>{mmss(left)}</b>
            </p>
          )}
          <div className="pf-hold__track">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>

        {expired ? (
          <div className="pf-actions">
            <Link to={`/events/${event.slug}`} className="pf-retry">
              Pick tickets again <Icon name="arrow" size={26} />
            </Link>
          </div>
        ) : (
          <>
            <div className="pf-actions">
              <button
                type="button"
                className="pf-retry"
                onClick={() => retry(failed)}
              >
                Try again <Icon name="arrow" size={26} />
              </button>
            </div>
            <div className="pf-alt">
              {others.map((m) => (
                <button key={m} type="button" onClick={() => retry(m)}>
                  {m === "card" ? "Use card" : `Try ${LABEL[m]}`}
                </button>
              ))}
            </div>
          </>
        )}

        <Link to={`/events/${event.slug}`} className="pf-back">
          Back to event
        </Link>

        <ol className="pf-notes">
          <li>
            <span>01</span>
            <p>
              <b>Money deducted?</b> — It will be refunded automatically within
              7 days.
            </p>
          </li>
          <li>
            <span>02</span>
            <p>
              <b>Need help?</b> — Quote order #{shortId} to support@tapntix.com
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}
