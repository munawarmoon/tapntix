import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../../components/ui/Icon.jsx";
import Toast from "../../../components/ui/Toast.jsx";
import { EVENTS } from "../../../data/mockEvents.js";
import {
  CATEGORY_OPTIONS,
  loadAdminEvents,
} from "../../../data/adminEvents.js";
import { dateParts, formatTaka } from "../../../utils/format.js";
import { useToast } from "../../../utils/hooks.js";
import { useEffect } from "react";
import "../admin-shared.css";
import "./AdminEvents.css";

const catLabel = Object.fromEntries(CATEGORY_OPTIONS);
const STATUS_LABEL = {
  on_sale: "On sale",
  few_left: "Few left",
  sold_out: "Sold out",
  published: "Published",
  draft: "Draft",
};
// stable fake "sold %" per event so the table does not jump around
const soldPct = (id) => ((id * 37) % 61) + 35;

export default function AdminEvents() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [msg, toast] = useToast();

  useEffect(() => {
    if (params.get("published")) {
      toast("Event published");
      setParams({}, { replace: true });
    }
  }, [params, setParams, toast]);

  const rows = useMemo(() => {
    const mine = loadAdminEvents().map((e) => ({
      key: e.id,
      title: e.title || "Untitled draft",
      category: e.category,
      city: e.city,
      startsAt: e.date ? `${e.date}T${e.startTime || "00:00"}:00+06:00` : null,
      price: Math.min(...e.tiers.map((t) => Number(t.price) || Infinity)),
      status: e.status,
      sold: 0,
      draftId: e.id,
      slug: null,
    }));
    const demo = EVENTS.map((e) => ({
      key: `e${e.id}`,
      title: e.title,
      category: e.category,
      city: e.city,
      startsAt: e.startsAt,
      price: e.price,
      status: e.status,
      sold: e.status === "sold_out" ? 100 : soldPct(e.id),
      slug: e.slug,
    }));
    return [...mine, ...demo];
  }, []);

  const list = rows.filter(
    (r) =>
      (!q || `${r.title} ${r.city}`.toLowerCase().includes(q.toLowerCase())) &&
      (!status || r.status === status),
  );

  return (
    <div className="adm ae-admin">
      <header className="adm__head">
        <h1 className="adm__title">
          Events <span>({rows.length})</span>
        </h1>
        <Link to="/admin/events/new" className="adm-btn adm-btn--lime">
          <Icon name="plus" size={16} strokeWidth={3} /> New event
        </Link>
      </header>

      <div className="adm-tools">
        <label className="adm-search">
          <Icon name="search" size={18} />
          <span className="sr-only">Search events</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events..."
          />
        </label>
        <select
          className="adm-select"
          aria-label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Status</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="adm-table">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Category</th>
              <th>City</th>
              <th>Date</th>
              <th className="num">From</th>
              <th>Sold</th>
              <th>Status</th>
              <th className="num">Action</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="adm-empty">
                  No events found
                </td>
              </tr>
            )}
            {list.map((r) => {
              const d = r.startsAt ? dateParts(r.startsAt) : null;
              return (
                <tr key={r.key}>
                  <td>
                    <b>{r.title}</b>
                  </td>
                  <td>{catLabel[r.category]}</td>
                  <td>{r.city}</td>
                  <td>{d ? `${d.day} ${d.month} ${d.year}` : "—"}</td>
                  <td className="num">
                    {Number.isFinite(r.price) ? formatTaka(r.price) : "—"}
                  </td>
                  <td>
                    <div
                      className="aea-meter"
                      role="meter"
                      aria-valuenow={r.sold}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${r.sold}% sold`}
                    >
                      <i style={{ width: `${r.sold}%` }} />
                    </div>
                    <small>{r.sold}%</small>
                  </td>
                  <td>
                    <span className={`adm-pill adm-pill--${r.status}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="num">
                    {r.slug ? (
                      <Link
                        className="adm-btn adm-btn--sm"
                        to={`/events/${r.slug}`}
                      >
                        View
                      </Link>
                    ) : (
                      <Link
                        className="adm-btn adm-btn--sm"
                        to={`/admin/events/new?draft=${r.draftId}`}
                      >
                        <Icon name="edit" size={14} /> Edit
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="aea-note">
        Events you publish here are stored in your browser for now. They appear
        on the public site once the backend is connected.
      </p>
      <Toast message={msg} />
    </div>
  );
}
