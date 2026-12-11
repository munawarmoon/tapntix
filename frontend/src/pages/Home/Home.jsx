import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import Placeholder from "../../components/ui/Placeholder.jsx";
import FauxQR from "../../components/ui/FauxQR.jsx";
import Marquee from "../../components/layout/Marquee.jsx";
import {
  CATEGORIES,
  CITIES,
  EVENTS,
  cityCount,
} from "../../data/mockEvents.js";
import { nextEvent } from "../../utils/events.js";
import { dateParts, formatTaka, formatTime } from "../../utils/format.js";
import "./Home.css";

const TRENDING_IDS = [1, 2, 3, 4, 5];

function useCountdown(target) {
  const calc = () => Math.max(0, new Date(target).getTime() - Date.now());
  const [ms, setMs] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => setMs(calc()), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const s = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return [
    { v: pad(Math.floor(s / 86400)), l: "Days" },
    { v: pad(Math.floor((s % 86400) / 3600)), l: "Hrs" },
    { v: pad(Math.floor((s % 3600) / 60)), l: "Min" },
    { v: pad(s % 60), l: "Sec" },
  ];
}

export default function Home() {
  const featured = EVENTS.find((e) => e.id === 1);
  const next = nextEvent(EVENTS);
  const countdown = useCountdown(next.startsAt);
  const trending = TRENDING_IDS.map((id) => EVENTS.find((e) => e.id === id));
  const fd = dateParts(featured.startsAt);
  const nd = dateParts(next.startsAt);

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="home-hero">
        <div className="home-hero__copy container">
          <h1 className="home-hero__title">
            <span>Tap.</span>
            <span className="home-hero__mark">Book.</span>
            <span>Go.</span>
          </h1>
          <p className="home-hero__sub">
            Your next event is just a click away.
          </p>
          <div className="home-hero__cta">
            <Link to="/events" className="btn btn--dark">
              Explore events
            </Link>
            <Link to="/events?when=weekend" className="btn btn--outline">
              This weekend
            </Link>
          </div>
        </div>

        <div className="home-hero__art" aria-hidden="true">
          <div className="home-hero__panel home-hero__panel--a">
            <Placeholder tone="dark" />
          </div>
          <div className="home-hero__panel home-hero__panel--b">
            <Placeholder tone="mid" />
          </div>
          <div className="home-hero__panel home-hero__panel--c">
            <Placeholder tone="lime" />
          </div>

          <Link
            to={`/events/${featured.slug}`}
            className="home-ticket"
            aria-label={`${featured.title}, ${fd.day} ${fd.month}`}
          >
            <div className="home-ticket__main">
              <p className="home-ticket__title">{featured.title}</p>
              <p className="home-ticket__tag">Music • People • Vibes</p>
              <div className="home-ticket__meta">
                <span>
                  <Icon name="calendar" size={18} />{" "}
                  <b>
                    {fd.month} {fd.day}, {fd.year}
                  </b>{" "}
                  {fd.weekday} • {formatTime(featured.startsAt)}
                </span>
                <span>
                  <Icon name="pin" size={18} /> <b>{featured.venue}</b>{" "}
                  {featured.city}
                </span>
              </div>
            </div>
            <div className="home-ticket__stub">
              <FauxQR size={86} seed={11} />
              <i className="home-ticket__bars" />
            </div>
          </Link>
        </div>

        <Marquee
          items={[
            "Live now",
            "124 people booking",
            "Dhaka",
            "Chattogram",
            "Sylhet",
            "Khulna",
          ]}
        />
      </section>

      {/* ================= CATEGORIES ================= */}
      <nav className="home-cats" aria-label="Browse by category">
        {CATEGORIES.map((c, i) => (
          <Link
            key={c.key}
            to={`/events?category=${c.key}`}
            className={`home-cats__item ${i === 0 ? "is-first" : ""}`}
          >
            <Icon name={c.icon} size={30} />
            <span>{c.label}</span>
          </Link>
        ))}
      </nav>

      {/* ================= TRENDING ================= */}
      <section className="home-trending container" aria-labelledby="trending-h">
        <h2 id="trending-h" className="home-h2">
          Trending now
        </h2>
        <div className="home-trending__grid">
          {trending.map((e, i) => {
            const d = dateParts(e.startsAt);
            return (
              <Link
                key={e.id}
                to={`/events/${e.slug}`}
                className={`tile ${i === 0 ? "tile--big" : ""} ${e.tone === "lime" ? "tile--lime" : ""}`}
              >
                <div className="tile__bg">
                  <Placeholder tone={e.tone} src={e.image} />
                </div>
                <span className="tile__date">
                  {d.day} {d.month}
                </span>
                <h3 className="tile__title">{e.title}</h3>
                {i === 0 && <p className="tile__tag">{e.tagline}</p>}
                <span className="tile__price">{formatTaka(e.price)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ================= NEXT BIG NIGHT ================= */}
      <section className="home-next on-dark" aria-label="Next big night">
        <div className="home-next__inner container">
          <div className="home-next__label">
            <h2>Next big night</h2>
            <p>
              {next.title} • {nd.day} {nd.month}
            </p>
          </div>
          <div
            className="home-next__clock"
            role="timer"
            aria-label={`Time until ${next.title}`}
          >
            {countdown.map((c, i) => (
              <div key={c.l} className="home-next__unit">
                <b>{c.v}</b>
                <span>{c.l}</span>
                {i < 3 && <i aria-hidden="true">:</i>}
              </div>
            ))}
          </div>
          <Link
            to={`/events/${next.slug}`}
            className="btn btn--lime home-next__btn"
          >
            Grab tickets
          </Link>
        </div>
      </section>

      {/* ================= CITIES ================= */}
      <section className="home-cities" aria-label="Events by city">
        {CITIES.map((city) => (
          <Link
            key={city}
            to={`/events?city=${city}`}
            className="home-cities__row"
          >
            <span className="home-cities__name">{city}</span>
            <span className="home-cities__count">
              <Icon name="arrow" size={18} /> {cityCount(city)} events
            </span>
          </Link>
        ))}
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="home-how" aria-labelledby="how-h">
        <div className="home-how__inner container">
          <h2 id="how-h" className="home-how__title">
            How it works
          </h2>
          <ol className="home-how__steps">
            <li>
              <b>01</b>
              <h3>Pick</h3>
              <p>Choose your favorite event.</p>
            </li>
            <li>
              <b>02</b>
              <h3>Pay</h3>
              <p>Securely pay online.</p>
            </li>
            <li>
              <b>03</b>
              <h3>Scan</h3>
              <p>Show your ticket at the venue.</p>
            </li>
          </ol>
          <div className="home-how__art" aria-hidden="true">
            <div className="home-how__ticket">
              <FauxQR size={96} seed={5} />
              <i className="home-ticket__bars" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
