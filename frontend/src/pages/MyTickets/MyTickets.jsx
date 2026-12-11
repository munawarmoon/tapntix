import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import FauxQR from "../../components/ui/FauxQR.jsx";
import Toast from "../../components/ui/Toast.jsx";
import EventCard from "../../components/events/EventCard.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { EVENTS } from "../../data/mockEvents.js";
import {
  BASE_TICKETS,
  SAVED_SLUGS,
  eventForTicket,
  isPastStatus,
} from "../../data/myTickets.js";
import { loadBooking } from "../../utils/booking.js";
import { downloadICS } from "../../utils/ics.js";
import { useNow, useToast } from "../../utils/hooks.js";
import { dateParts, formatTime } from "../../utils/format.js";
import "./MyTickets.css";

const STATUS_LABEL = {
  valid: "Valid",
  transferred: "Transferred",
  used: "Used",
  expired: "Expired",
};

/** Tickets from the order the user just paid for (saved by the checkout flow). */
function ticketsFromLastOrder(user) {
  const b = loadBooking();
  if (!b?.order || b.order.status !== "paid") return [];
  const base = b.order.id.split("-").pop();
  let n = 0;
  return b.items.flatMap((i) =>
    Array.from({ length: i.qty }, () => ({
      code: `TPX-${base}-0${++n}`,
      slug: b.slug,
      tier: i.name,
      status: "valid",
      holder: b.holder,
      fresh: true,
    })),
  );
}

function TicketCard({ t, onQR, onCal, holder }) {
  const ev = eventForTicket(t);
  const { day, month, weekday } = dateParts(ev.startsAt);
  const dead = isPastStatus(t.status);
  return (
    <article
      className={`mt-ticket ${dead ? "is-dead" : ""} ${t.fresh ? "is-fresh" : ""}`}
    >
      <div className="mt-ticket__main">
        <div className="mt-ticket__top">
          <h3>{ev.title}</h3>
          <span className={`mt-badge mt-badge--${t.status}`}>
            {STATUS_LABEL[t.status]}
          </span>
        </div>
        <p className="mt-ticket__meta">
          {day} {month} • {weekday} • {formatTime(ev.startsAt)} • {ev.venue},{" "}
          {ev.city}
        </p>
        <p className="mt-ticket__who">
          <span className="mt-tier">{t.tier}</span> Holder: {t.holder || holder}
        </p>
        <div className="mt-ticket__btns">
          <button type="button" disabled={dead} onClick={() => onQR(t)}>
            View QR
          </button>
          <button type="button" disabled={dead} onClick={() => onCal(ev)}>
            Add to calendar
          </button>
        </div>
      </div>
      <div className="mt-ticket__stub">
        <FauxQR
          size={96}
          seed={t.code.length * 7 + t.code.charCodeAt(t.code.length - 1)}
        />
        <small>{t.code}</small>
      </div>
    </article>
  );
}

export default function MyTickets() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = ["upcoming", "past", "saved"].includes(params.get("tab"))
    ? params.get("tab")
    : "upcoming";
  const [qr, setQr] = useState(null);
  const [msg, toast] = useToast();
  const dialog = useRef(null);
  const now = useNow(1000);

  const all = useMemo(() => {
    const fresh = ticketsFromLastOrder(user);
    const have = new Set(fresh.map((t) => t.code));
    return [...fresh, ...BASE_TICKETS.filter((t) => !have.has(t.code))];
  }, [user]);
  const upcoming = all.filter((t) => !isPastStatus(t.status));
  const past = all.filter((t) => isPastStatus(t.status));
  const saved = SAVED_SLUGS.map((s) => EVENTS.find((e) => e.slug === s)).filter(
    Boolean,
  );
  const list = tab === "upcoming" ? upcoming : past;

  // next valid event for the countdown bar
  const nextUp = upcoming
    .filter((t) => t.status === "valid")
    .map(eventForTicket)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))[0];
  const left = nextUp
    ? Math.max(0, new Date(nextUp.startsAt).getTime() - now)
    : 0;
  const cd = `${Math.floor(left / 86400000)} days : ${String(Math.floor((left % 86400000) / 3600000)).padStart(2, "0")} hrs : ${String(Math.floor((left % 3600000) / 60000)).padStart(2, "0")} min`;

  // native <dialog> handles focus + Escape for us
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (qr && !d.open) d.showModal();
    if (!qr && d.open) d.close();
  }, [qr]);

  const tabs = [
    ["upcoming", `Upcoming (${upcoming.length})`],
    ["past", `Past (${past.length})`],
    ["saved", `Saved (${saved.length})`],
  ];
  const qrEvent = qr && eventForTicket(qr);

  return (
    <div className="mt container">
      <h1 className="mt__title">
        My tickets <span>({all.length})</span>
      </h1>

      <div className="mt__tabs">
        <div role="group" aria-label="Ticket filter">
          {tabs.map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={tab === k}
              className={tab === k ? "is-on" : ""}
              onClick={() =>
                setParams(k === "upcoming" ? {} : { tab: k }, { replace: true })
              }
            >
              {l}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mt__history"
          onClick={() => setParams({ tab: "past" }, { replace: true })}
        >
          View order history
        </button>
      </div>

      {nextUp && tab === "upcoming" && (
        <section className="mt-next on-dark" aria-label="Next up">
          <div>
            <small>Next up</small>
            <h2>
              {nextUp.title} {dateParts(nextUp.startsAt).year}
            </h2>
          </div>
          <p role="timer">{cd}</p>
        </section>
      )}

      {tab !== "saved" ? (
        <section aria-labelledby="mt-list">
          <h2 id="mt-list" className="mt__sub">
            Ticket list
          </h2>
          {list.length === 0 ? (
            <div className="mt-empty">
              <p>
                {tab === "upcoming"
                  ? "No upcoming tickets yet."
                  : "No past tickets yet."}
              </p>
              <Link to="/events" className="btn btn--dark">
                Explore events
              </Link>
            </div>
          ) : (
            <div className="mt-list">
              {list.map((t, i) => (
                <div
                  key={t.code}
                  style={{ "--i": i }}
                  className="mt-list__item"
                >
                  <TicketCard
                    t={t}
                    holder={user?.name}
                    onQR={setQr}
                    onCal={(ev) => {
                      downloadICS(ev);
                      toast("Calendar file downloaded");
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section aria-labelledby="mt-saved">
          <h2 id="mt-saved" className="mt__sub">
            Saved events
          </h2>
          <div className="mt-saved">
            {saved.map((e) => (
              <EventCard key={e.id} event={e} variant="grid" />
            ))}
          </div>
        </section>
      )}

      <Link to="/events" className="mt-hint">
        <span>Looking for more?</span>{" "}
        <b>
          Explore events <Icon name="arrow" size={18} />
        </b>
      </Link>

      <dialog
        ref={dialog}
        className="mt-dialog"
        onClose={() => setQr(null)}
        onClick={(e) => e.target === dialog.current && setQr(null)}
        aria-label="Ticket QR code"
      >
        {qr && (
          <div className="mt-dialog__in">
            <button
              type="button"
              className="mt-dialog__x"
              onClick={() => setQr(null)}
              aria-label="Close"
            >
              <Icon name="x" size={22} strokeWidth={3} />
            </button>
            <h2>{qrEvent.title}</h2>
            <p>
              {qr.tier} • {qr.holder || user?.name}
            </p>
            <div className="mt-dialog__qr">
              <FauxQR
                size={260}
                seed={
                  qr.code.length * 7 + qr.code.charCodeAt(qr.code.length - 1)
                }
              />
            </div>
            <code>{qr.code}</code>
            <small>Turn your screen brightness up before scanning.</small>
          </div>
        )}
      </dialog>
      <Toast message={msg} />
    </div>
  );
}
