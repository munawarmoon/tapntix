import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon.jsx";
import { EVENTS } from "../../../data/mockEvents.js";
import { dateParts, formatTime } from "../../../utils/format.js";
import "../admin-shared.css";
import "./CheckInHub.css";

// Demo numbers. Replace with GET /api/admin/checkin-summary
const stats = (id) => {
  const total = 300 + ((id * 211) % 900);
  const done = Math.round((total * (((id * 17) % 40) + 5)) / 100);
  return { total, done };
};

export default function CheckInHub() {
  const list = EVENTS.filter((e) => e.status !== "sold_out")
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .slice(0, 6);
  return (
    <div className="adm">
      <header className="adm__head">
        <div>
          <h1 className="adm__title">Check-in</h1>
          <p className="adm__sub">
            Pick an event, then open the gate scanner on a phone at the door.
          </p>
        </div>
      </header>
      <ul className="chk-grid">
        {list.map((e, i) => {
          const { total, done } = stats(e.id);
          const d = dateParts(e.startsAt);
          const pct = Math.round((done / total) * 100);
          return (
            <li key={e.id} className="adm-card chk-card" style={{ "--i": i }}>
              <h2 className="adm-card__bar">{e.title}</h2>
              <div className="chk-card__body">
                <p>
                  {d.day} {d.month} • {formatTime(e.startsAt)} • {e.venue}
                </p>
                <div className="chk-card__num">
                  <b>{done}</b>
                  <span>of {total} checked in</span>
                </div>
                <div
                  className="chk-meter"
                  role="meter"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${pct}% checked in`}
                >
                  <i style={{ width: `${pct}%` }} />
                </div>
                <Link
                  to={`/gate?event=${e.slug}`}
                  className="adm-btn adm-btn--lime"
                >
                  Open gate scanner <Icon name="arrow" size={18} />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
