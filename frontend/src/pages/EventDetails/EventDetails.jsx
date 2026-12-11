import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import Placeholder from "../../components/ui/Placeholder.jsx";
import NotFound from "../NotFound/NotFound.jsx";
import { CATEGORIES } from "../../data/mockEvents.js";
import { getEventBySlug, getEventDetails } from "../../data/eventDetails.js";
import { dateParts, formatTaka, formatTime } from "../../utils/format.js";
import { saveBooking, HOLD_MS } from "../../utils/booking.js";
import { useCountUp } from "../../utils/hooks.js";
import "./EventDetails.css";

const MAX_PER_TIER = 6;

function Section({ n, title, children }) {
  return (
    <section className="ed-sec" aria-labelledby={`ed-${n}`}>
      <div className="ed-sec__head">
        <span className="ed-sec__n" aria-hidden="true">
          {n}
        </span>
        <h2 id={`ed-${n}`}>{title}</h2>
      </div>
      <div className="ed-sec__body">{children}</div>
    </section>
  );
}

function EventView({ event }) {
  const navigate = useNavigate();
  const d = useMemo(() => getEventDetails(event), [event]);
  const [qty, setQty] = useState({});
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState(null);

  const { day, month, weekday, year } = dateParts(event.startsAt);
  const category = CATEGORIES.find((c) => c.key === event.category);
  const available = d.tiers.filter((t) => t.left > 0);
  const eventSoldOut = available.length === 0;
  const from = available.length
    ? Math.min(...available.map((t) => t.price))
    : event.price;

  const items = d.tiers
    .filter((t) => qty[t.id] > 0)
    .map((t) => ({
      tierId: t.id,
      name: t.name,
      price: t.price,
      qty: qty[t.id],
    }));
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const shownTotal = useCountUp(total, 450);

  const change = (t, delta) =>
    setQty((q) => ({
      ...q,
      [t.id]: Math.max(
        0,
        Math.min(Math.min(t.left, MAX_PER_TIER), (q[t.id] || 0) + delta),
      ),
    }));

  const checkout = () => {
    if (!count) return;
    saveBooking({ slug: event.slug, items, heldUntil: Date.now() + HOLD_MS });
    navigate("/checkout");
  };

  return (
    <div className="ed">
      <div className="ed__top container">
        <nav className="ed-crumbs" aria-label="Breadcrumb">
          <Link to="/events">Events</Link> /{" "}
          <Link to={`/events?category=${event.category}`}>
            {category?.label}
          </Link>{" "}
          / <span aria-current="page">{event.title}</span>
        </nav>
        <h1 className="ed-title">
          <span className="ed-title__in">
            {event.title} <mark>{year}</mark>
          </span>
        </h1>
      </div>

      <div className="ed-banner">
        <Placeholder
          tone={event.tone === "lime" ? "dark" : event.tone}
          src={event.image}
          alt=""
        />
      </div>

      <dl className="ed-info">
        <div>
          <dt>Date</dt>
          <dd>
            {day} {month} • {weekday}
          </dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{formatTime(event.startsAt)}</dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>
            {event.venue}, {event.city}
          </dd>
        </div>
        <div>
          <dt>{eventSoldOut ? "Status" : "From"}</dt>
          <dd>{eventSoldOut ? "Sold out" : formatTaka(from)}</dd>
        </div>
      </dl>

      <div className="ed__body container">
        <Section n="01" title="About">
          <div className="ed-about">
            {d.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {more &&
              d.more.map((p) => (
                <p key={p} className="ed-about__more">
                  {p}
                </p>
              ))}
            <button
              type="button"
              className="ed-link"
              onClick={() => setMore((m) => !m)}
              aria-expanded={more}
            >
              {more ? "Read less" : "Read more"}
            </button>
          </div>
        </Section>

        {d.lineup.length > 0 && (
          <Section n="02" title="Lineup">
            <ul className="ed-lineup">
              {d.lineup.map((a) => (
                <li key={a.name} className={a.headliner ? "is-head" : ""}>
                  <div className="ed-lineup__pic">
                    <Placeholder tone={a.tone} src={a.image} />
                    {a.headliner && <span>Headliner</span>}
                  </div>
                  <p>{a.name}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section n="03" title="Schedule">
          <ul className="ed-sched">
            {d.schedule.map((s) => (
              <li key={s.time}>
                <b>{s.time}</b>
                <i aria-hidden="true" />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section n="04" title="Tickets">
          <div className="ed-tiers">
            {d.tiers.map((t) => {
              const q = qty[t.id] || 0;
              const sold = t.left === 0;
              const cap = Math.min(t.left, MAX_PER_TIER);
              return (
                <div
                  key={t.id}
                  className={`ed-tier ${q ? "is-on" : ""} ${sold ? "is-sold" : ""}`}
                >
                  <div className="ed-tier__info">
                    <h3>{t.name}</h3>
                    <p>{t.note}</p>
                  </div>
                  <div className="ed-tier__price">
                    <b>{formatTaka(t.price)}</b>
                    <span>
                      {sold
                        ? ""
                        : t.left <= 50
                          ? `Only ${t.left} left`
                          : "On sale"}
                    </span>
                  </div>
                  {sold && <span className="ed-tier__stamp">Sold out</span>}
                  <div
                    className="ed-step"
                    role="group"
                    aria-label={`${t.name} quantity`}
                  >
                    <button
                      type="button"
                      onClick={() => change(t, -1)}
                      disabled={sold || q === 0}
                      aria-label={`Remove one ${t.name} ticket`}
                    >
                      <Icon name="minus" size={18} strokeWidth={3} />
                    </button>
                    <output key={q} aria-live="polite">
                      {q}
                    </output>
                    <button
                      type="button"
                      onClick={() => change(t, 1)}
                      disabled={sold || q >= cap}
                      aria-label={`Add one ${t.name} ticket`}
                    >
                      <Icon name="plus" size={18} strokeWidth={3} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="ed-note">
            Max {MAX_PER_TIER} per ticket type. Tickets are held for 10 minutes
            once you check out.
          </p>
        </Section>

        <Section n="05" title="Good to know">
          <ul className="ed-know">
            {d.know.map((k, i) => (
              <li key={k.q} className={open === i ? "is-open" : ""}>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`know-${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  <Icon name={open === i ? "minusbox" : "plusbox"} size={22} />
                  {k.q}
                </button>
                <div className="ed-know__panel" id={`know-${i}`} role="region">
                  <p>{k.a}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <div className={`ed-bar on-dark ${count ? "has-items" : ""}`}>
        <div className="ed-bar__in container">
          <p className="ed-bar__sum">
            {eventSoldOut
              ? "Sold out"
              : count
                ? items.map((i) => `${i.qty} × ${i.name}`).join(" + ")
                : "Select your tickets"}
          </p>
          <p className="ed-bar__total">
            <small>Total</small>
            <b>{formatTaka(shownTotal)}</b>
          </p>
          <button
            type="button"
            className="ed-bar__btn"
            onClick={checkout}
            disabled={!count}
          >
            Checkout <Icon name="arrow" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EventDetails() {
  const { slug } = useParams();
  const event = getEventBySlug(slug);
  if (!event) return <NotFound />;
  return <EventView key={event.slug} event={event} />;
}
