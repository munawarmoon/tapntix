import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "../../../components/ui/Icon.jsx";
import {
  RANGES,
  TOP_EVENTS,
  BOOKINGS,
  ATTENTION,
  CHECKIN_POOL,
} from "../../../data/adminMock.js";
import { useCountUp, useNow } from "../../../utils/hooks.js";
import "./Dashboard.css";

const inr = (n) => Number(n).toLocaleString("en-IN"); // 8,42,500 style grouping
const taka = (n) => `৳ ${inr(n)}`;
const short = (v) =>
  v >= 100000 ? `৳ ${(v / 100000).toFixed(2)}L` : `৳ ${Math.round(v / 1000)}k`;
const pad = (n) => String(n).padStart(2, "0");

const greeting = (h) =>
  h < 5
    ? "Good night"
    : h < 12
      ? "Good morning"
      : h < 17
        ? "Good afternoon"
        : h < 21
          ? "Good evening"
          : "Good night";
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function Stat({ label, value, money, hot, badge }) {
  const shown = useCountUp(value, 1000);
  return (
    <div className={`ad-stat ${hot ? "is-hot" : ""}`}>
      <p>{label}</p>
      {badge != null && (
        <span className="ad-stat__badge">
          {badge >= 0 ? "+" : ""}
          {badge}%
        </span>
      )}
      <b>{money ? taka(shown) : inr(shown)}</b>
    </div>
  );
}

/** Fake live feed. Replace with a WebSocket / polling GET /api/admin/checkins */
function useLiveCheckins() {
  const seed = useRef(0);
  const make = (minsAgo, forceUsed) => {
    const t = new Date(Date.now() - minsAgo * 60000);
    seed.current += 1;
    const used = forceUsed ?? seed.current % 7 === 0;
    return {
      id: seed.current,
      time: `${pad(t.getHours())}:${pad(t.getMinutes())}`,
      code: `TPX-${4700 + Math.floor(Math.random() * 300)}-0${1 + (seed.current % 4)}`,
      tier: CHECKIN_POOL[seed.current % CHECKIN_POOL.length],
      used,
    };
  };
  const [rows, setRows] = useState(() => [
    make(0),
    make(1),
    make(2, true),
    make(3, false),
    make(4, false),
  ]);
  useEffect(() => {
    const t = setInterval(
      () => setRows((r) => [make(0), ...r].slice(0, 6)),
      4500,
    );
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return rows;
}

export default function Dashboard() {
  const [range, setRange] = useState("7d");
  const data = RANGES[range];
  const now = useNow(30000);
  const d = new Date(now);
  const max = Math.max(...data.values);
  const maxIdx = data.values.indexOf(max);
  const [hover, setHover] = useState(null);
  const active = hover ?? maxIdx;
  const revenue = useMemo(() => data.values.reduce((s, v) => s + v, 0), [data]);
  const checkins = useLiveCheckins();
  const h12 = d.getHours() % 12 || 12;

  return (
    <div className="ad">
      <header className="ad__head">
        <h1 className="ad__title">{greeting(d.getHours())}, admin.</h1>
        <p className="ad__date">
          {DAYS[d.getDay()]}, {pad(d.getDate())} {MONTHS[d.getMonth()]}{" "}
          {d.getFullYear()} • {pad(h12)}:{pad(d.getMinutes())}{" "}
          {d.getHours() < 12 ? "AM" : "PM"}
        </p>
        <div className="ad__range" role="group" aria-label="Time range">
          {Object.entries(RANGES).map(([k, r]) => (
            <button
              key={k}
              type="button"
              aria-pressed={range === k}
              className={range === k ? "is-on" : ""}
              onClick={() => {
                setRange(k);
                setHover(null);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      <section className="ad__stats" aria-label="Key numbers">
        <Stat hot label="Revenue" value={revenue} money badge={data.delta} />
        <Stat label="Tickets sold" value={data.tickets} />
        <Stat label="Active events" value={23} />
        <Stat label="Check-ins today" value={312} />
      </section>

      <div className="ad__mid">
        {/* ---------- sales chart ---------- */}
        <section className="ad-card ad-chart" aria-labelledby="ad-sales">
          <h2 id="ad-sales">Sales – {data.unit.toLowerCase()}</h2>
          <div className="ad-chart__plot" key={range}>
            {data.values.map((v, i) => (
              <button
                key={data.labels[i]}
                type="button"
                className={`ad-bar ${i === active ? "is-active" : ""}`}
                style={{ "--h": `${(v / max) * 100}%`, "--i": i }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${data.labels[i]}: ${taka(v)}`}
              >
                {i === active && (
                  <span className="ad-tip">
                    {data.labels[i]} • {taka(v)}
                  </span>
                )}
                <em>{short(v)}</em>
                <i />
                <small>{data.labels[i]}</small>
              </button>
            ))}
          </div>
        </section>

        {/* ---------- top events ---------- */}
        <section className="ad-card" aria-labelledby="ad-top">
          <h2 id="ad-top" className="ad-card__bar">
            Top events
          </h2>
          <ol className="ad-top">
            {TOP_EVENTS.map((e, i) => (
              <li key={e.title}>
                <span className="ad-top__n">{pad(i + 1)}</span>
                <div>
                  <p>{e.title}</p>
                  <div
                    className="ad-meter"
                    role="meter"
                    aria-valuenow={e.sold}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${e.title} ${e.sold}% sold`}
                  >
                    <i style={{ "--w": `${e.sold}%`, "--i": i }} />
                  </div>
                </div>
                <b>{e.sold}% sold</b>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- live check-in ---------- */}
        <section className="ad-card ad-live on-dark" aria-labelledby="ad-live">
          <h2 id="ad-live" className="ad-card__bar ad-live__bar">
            Live check-in{" "}
            <span>
              <i /> Live
            </span>
          </h2>
          <ul aria-live="off">
            {checkins.map((c) => (
              <li key={c.id} className={c.used ? "is-used" : ""}>
                <time>{c.time}</time>
                <code>{c.code}</code>
                <span>{c.used ? "Already used" : c.tier}</span>
                {c.used ? (
                  <Icon name="x" size={16} strokeWidth={3} />
                ) : (
                  <Icon name="check" size={16} strokeWidth={3} />
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="ad__low">
        <section className="ad-card" aria-labelledby="ad-book">
          <h2 id="ad-book" className="ad-card__bar">
            Recent bookings
          </h2>
          <div className="ad-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>User</th>
                  <th>Event</th>
                  <th>Tiers</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {BOOKINGS.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.user}</td>
                    <td>{b.event}</td>
                    <td>{b.tiers}</td>
                    <td>{taka(b.amount)}</td>
                    <td>{b.method}</td>
                    <td>
                      <span className={`ad-pill ad-pill--${b.status}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ad-card" aria-labelledby="ad-att">
          <h2 id="ad-att" className="ad-card__bar">
            Needs attention
          </h2>
          <ul className="ad-att">
            {ATTENTION.map((a) => (
              <li key={a.text}>
                <span>
                  <Icon name={a.icon} size={20} strokeWidth={2.5} />
                </span>
                {a.text}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
