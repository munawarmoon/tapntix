import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import InfoHead from "./InfoHead.jsx";
import "./Info.css";

const GROUPS = [
  {
    id: "booking",
    title: "Booking",
    items: [
      {
        q: "How do I book a ticket?",
        a: "Open an event, choose your ticket type and quantity, then press the book button. Fill in your details, pick a payment method and pay. Your e-ticket is ready as soon as the payment is confirmed.",
      },
      {
        q: "How long are my seats held?",
        a: "For 10 minutes from the moment you go to checkout. The timer is shown at the top of the page. When it runs out the seats are released so other fans can buy them.",
      },
      {
        q: "Is there a limit on tickets per order?",
        a: "Yes. You can buy up to 6 tickets of each ticket type in one order, and never more than what is left. This keeps tickets fair for everyone.",
      },
      {
        q: "Do I need an account to book?",
        a: "You can browse events without one. An account keeps all your tickets together in My Tickets, so you can find them again even if you lose the SMS or email.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    items: [
      {
        q: "Which payment methods can I use?",
        a: "bKash, Nagad, Rocket, and Visa or MasterCard cards.",
      },
      {
        q: "Are there extra fees?",
        a: "A small service fee is added to each order. You see the full total, including the fee and any promo discount, in the review step before you pay.",
      },
      {
        q: "How do promo codes work?",
        a: "Enter your code in the Promo code step at checkout and press Apply. The discount shows in the review right away. Only one code can be used per order.",
      },
      {
        q: "My money was deducted but I got no ticket. What now?",
        a: "Please don’t pay again. Check My Tickets after a few minutes. If the ticket does not appear, the amount is refunded automatically within 7 days, or you can contact us with your order number.",
      },
      {
        q: "My payment was declined. Was I charged?",
        a: "No. A declined payment does not issue a ticket and does not charge you. Your seats stay held until the timer ends, so you can try again or use another method.",
      },
    ],
  },
  {
    id: "tickets",
    title: "Tickets & entry",
    items: [
      {
        q: "Where do I find my ticket?",
        a: "In My Tickets after you log in. You also get a copy by SMS and email.",
      },
      {
        q: "How do I enter the venue?",
        a: "Show the QR code on your ticket at the gate. A staff member scans it. Each code works once, so please don’t share screenshots.",
      },
      {
        q: "Can I transfer or resell my ticket?",
        a: "Tickets are linked to the name on the order. Transfers are not available yet and resale above face value is not allowed.",
      },
      {
        q: "What if an event is cancelled or rescheduled?",
        a: "If an event is cancelled you get a full refund automatically. If it is rescheduled your ticket stays valid for the new date, and you may ask for a refund instead.",
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    items: [
      {
        q: "I forgot my password.",
        a: "Use the Forgot password link on the log in page. Password reset by SMS and email is coming with the full launch.",
      },
      {
        q: "Can I sign up with Google?",
        a: "Yes. Use Sign up with Google on the register page. You can add your phone number later in your profile.",
      },
    ],
  },
];

export default function FAQ() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUPS.filter((g) => group === "all" || g.id === group)
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            !q ||
            i.q.toLowerCase().includes(q) ||
            i.a.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length);
  }, [query, group]);

  return (
    <div className="info">
      <InfoHead
        kicker="FAQ"
        line1="Quick"
        line2="answers."
        lead="Most questions are answered below. If yours isn’t, we are one message away."
      />

      <div className="faq container">
        <div className="faq-tools">
          <div className="faq-search">
            <Icon name="search" size={20} />
            <label className="sr-only" htmlFor="faq-q">
              Search the FAQ
            </label>
            <input
              id="faq-q"
              type="search"
              placeholder="Search, e.g. refund"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="faq-chips" role="group" aria-label="Filter by topic">
            {[{ id: "all", title: "All" }, ...GROUPS].map((g) => (
              <button
                key={g.id}
                type="button"
                className={group === g.id ? "is-on" : ""}
                aria-pressed={group === g.id}
                onClick={() => setGroup(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="faq-empty" role="status">
            No answers match “{query}”. Try another word, or{" "}
            <Link to="/contact">ask us directly</Link>.
          </p>
        ) : (
          shown.map((g) => (
            <section
              key={g.id}
              className="faq-group"
              aria-labelledby={`faq-${g.id}`}
            >
              <h2 id={`faq-${g.id}`} className="info__h2">
                <span>
                  {String(GROUPS.findIndex((x) => x.id === g.id) + 1).padStart(
                    2,
                    "0",
                  )}
                </span>
                {g.title}
              </h2>
              <div className="faq-list">
                {g.items.map((i) => (
                  <details
                    key={i.q}
                    className="faq-item"
                    open={query.trim() ? true : undefined}
                  >
                    <summary>
                      <span>{i.q}</span>
                      <Icon name="plus" size={22} className="faq-item__plus" />
                    </summary>
                    <p>{i.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))
        )}

        <div className="faq-more">
          <h2>Still stuck?</h2>
          <Link to="/contact" className="btn btn--dark">
            Contact support <Icon name="arrow" size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}
