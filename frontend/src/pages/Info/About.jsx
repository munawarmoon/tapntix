import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import InfoHead from "./InfoHead.jsx";
import { CATEGORIES, CITIES, EVENTS } from "../../data/mockEvents.js";
import "./Info.css";

const STEPS = [
  {
    n: "01",
    t: "Pick",
    d: "Browse concerts, comedy, sports and more. Filter by city, date or price.",
  },
  {
    n: "02",
    t: "Pay",
    d: "Choose bKash, Nagad, Rocket or card. Your seats are held for 10 minutes while you pay.",
  },
  {
    n: "03",
    t: "Scan",
    d: "Your e-ticket arrives by SMS and email with a QR code. Show it at the gate.",
  },
];

const VALUES = [
  {
    t: "No surprises",
    d: "The price you see is the price you pay. Service fees are shown before checkout, never after.",
  },
  {
    t: "Built for Bangladesh",
    d: "Local payment methods, Dhaka-first events, and support that answers in your language.",
  },
  {
    t: "Fans first",
    d: "Fast pages, clear refunds and no dark patterns. A ticket should be the easy part of the night.",
  },
];

export default function About() {
  return (
    <div className="info">
      <InfoHead
        kicker="About us"
        line1="Tap. Book."
        line2="Go."
        lead="TAPNTIX is a ticketing platform for live events in Bangladesh. We make buying a ticket as quick as the tap on your phone."
      />

      <section className="info-stats container" aria-label="TAPNTIX in numbers">
        <div className="info-stats__grid">
          <div>
            <b>{EVENTS.length}</b>
            <span>Events listed</span>
          </div>
          <div>
            <b>{CITIES.length}</b>
            <span>Cities</span>
          </div>
          <div>
            <b>{CATEGORIES.length}</b>
            <span>Categories</span>
          </div>
          <div>
            <b>10 min</b>
            <span>Seat hold while you pay</span>
          </div>
        </div>
      </section>

      <section className="info__block container" aria-labelledby="ab-how">
        <h2 id="ab-how" className="info__h2">
          <span>01</span>How it works
        </h2>
        <ol className="info-steps">
          {STEPS.map((s) => (
            <li key={s.n} className="info-card">
              <span className="info-card__n">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="info__block container" aria-labelledby="ab-why">
        <h2 id="ab-why" className="info__h2">
          <span>02</span>What we stand for
        </h2>
        <ul className="info-values">
          {VALUES.map((v) => (
            <li key={v.t}>
              <h3>{v.t}</h3>
              <p>{v.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="info__block container">
        <p className="info-note">
          <Icon name="alert" size={20} />
          <span>
            TAPNTIX is a portfolio project. Events, prices and payments you see
            here are demo data, and no real money or tickets change hands.
          </span>
        </p>
      </section>

      <section className="info-cta on-dark">
        <div className="container info-cta__in">
          <h2>Ready for the next one?</h2>
          <Link to="/events" className="btn btn--lime">
            Explore events <Icon name="arrow" size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
