import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import InfoHead from "./InfoHead.jsx";
import "./Info.css";

const SECTIONS = [
  {
    id: "using",
    title: "Using TAPNTIX",
    body: [
      "TAPNTIX lets you browse events and buy tickets from the organisers who list them. By creating an account or placing an order you agree to these terms.",
      "You must give correct details and keep your login private. You are responsible for what happens under your account.",
    ],
  },
  {
    id: "tickets",
    title: "Tickets & entry",
    body: [
      "A ticket is a licence to enter one event, once. Each QR code can be scanned a single time, so please do not share it or post it online.",
      "Organisers may refuse entry for safety reasons or when the ticket is invalid, copied or resold above face value.",
      "Event details such as line-up, timings and venue can change. We will tell you by SMS and email if they do.",
    ],
  },
  {
    id: "payments",
    title: "Prices & payments",
    body: [
      "Prices are shown in Bangladeshi Taka (BDT). The total at checkout includes the ticket price, a service fee and any promo discount.",
      "Your seats are held for 10 minutes while you pay. If the time runs out the seats are released and you need to pick them again.",
      "A ticket is issued only after the payment is confirmed. If a payment is declined you are not charged.",
    ],
  },
  {
    id: "refunds",
    title: "Refunds & cancellations",
    body: [
      "If an event is cancelled you get a full refund of the ticket price and the service fee, back to the method you paid with.",
      "If an event is rescheduled your ticket stays valid for the new date. You can ask for a refund within 7 days of the announcement.",
      "Tickets are not refundable if you simply change your mind, unless the organiser says otherwise on the event page.",
      "If money is deducted but no ticket is issued, the amount is returned automatically within 7 days.",
    ],
  },
  {
    id: "privacy",
    title: "Your data",
    body: [
      "We collect your name, phone number and email to issue tickets and contact you about your orders. We do not sell your data.",
      "Payments are handled by the payment provider. We never see or store your PIN or full card number.",
    ],
  },
  {
    id: "conduct",
    title: "Fair use",
    body: [
      "Do not use bots, scalp tickets, or try to break or overload the site. We may cancel orders and close accounts that do.",
    ],
  },
  {
    id: "changes",
    title: "Changes & contact",
    body: [
      "We may update these terms. The date at the top shows the latest version. Questions? Reach us through the contact page.",
    ],
  },
];

export default function Terms() {
  const { hash } = useLocation();

  // jump to a section when the page is opened with #refunds etc.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el)
      setTimeout(
        () => el.scrollIntoView({ behavior: "smooth", block: "start" }),
        60,
      );
  }, [hash]);

  return (
    <div className="info">
      <InfoHead
        kicker="Legal"
        line1="Terms &"
        line2="conditions."
        lead="The short, plain-language version of how TAPNTIX works for fans."
      >
        <p className="info__date">Last updated: 11 December 2026</p>
      </InfoHead>

      <div className="tm container">
        <nav className="tm-toc" aria-label="On this page">
          <h2>On this page</h2>
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="tm-body">
          <p className="info-note">
            <Icon name="alert" size={20} />
            <span>
              TAPNTIX is a portfolio project. These terms are sample text for
              demonstration and are not legal advice.
            </span>
          </p>

          {SECTIONS.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              className="tm-sec"
              aria-labelledby={`${s.id}-h`}
            >
              <h2 id={`${s.id}-h`} className="info__h2">
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}

          <p className="tm-end">
            Questions about these terms? <Link to="/contact">Contact us</Link>{" "}
            or read the <Link to="/faq">FAQ</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
