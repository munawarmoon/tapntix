import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/ui/Icon.jsx";
import Toast from "../../../components/ui/Toast.jsx";
import { BOOKINGS, EVENT_TITLES } from "../../../data/bookingsMock.js";
import { downloadCSV } from "../../../utils/csv.js";
import { useToast } from "../../../utils/hooks.js";
import "../admin-shared.css";
import "./Bookings.css";

const STATUSES = ["paid", "pending", "refunded", "failed"];
const METHODS = ["bKash", "Nagad", "Rocket", "Card"];
const DATES = { "7d": "Last 7 days", "30d": "Last 30 days" };
const inr = (n) => Number(n).toLocaleString("en-IN");
const day = (iso) => iso.slice(0, 10);
const EMPTY = { q: "", event: "", status: "", method: "", date: "" };
const REF_NOW = new Date("2026-12-06T02:10:00+06:00").getTime(); // fixed so demo data stays stable

export default function Bookings() {
  const [rows, setRows] = useState(BOOKINGS);
  const [f, setF] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [per, setPer] = useState(20);
  const [picked, setPicked] = useState(new Set());
  const [open, setOpen] = useState(null); // expanded row id
  const [confirm, setConfirm] = useState(null); // id waiting for "confirm refund"
  const [msg, toast] = useToast();

  const counts = useMemo(
    () =>
      Object.fromEntries(
        STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]),
      ),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const span = f.date === "7d" ? 7 : f.date === "30d" ? 30 : 0;
    return rows.filter((r) => {
      if (
        q &&
        !`${r.id} ${r.name} ${r.phone} ${r.email}`.toLowerCase().includes(q)
      )
        return false;
      if (f.event && r.event !== f.event) return false;
      if (f.status && r.status !== f.status) return false;
      if (f.method && r.method !== f.method) return false;
      if (span && REF_NOW - new Date(r.date).getTime() > span * 86400000)
        return false;
      return true;
    });
  }, [rows, f]);

  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const cur = Math.min(page, pages);
  const view = filtered.slice((cur - 1) * per, cur * per);
  const dirty = Object.values(f).some(Boolean);

  const upd = (k, v) => {
    setF((s) => ({ ...s, [k]: v }));
    setPage(1);
    setPicked(new Set());
  };
  useEffect(() => {
    setOpen(null);
    setConfirm(null);
  }, [cur, per]);

  const allOnPage = view.length > 0 && view.every((r) => picked.has(r.id));
  const toggleAll = () =>
    setPicked((p) => {
      const n = new Set(p);
      view.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id)));
      return n;
    });
  const toggle = (id) =>
    setPicked((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const refund = (ids) => {
    // Real app: POST /api/admin/bookings/:id/refund (gateway refund + free the seats)
    let n = 0;
    setRows((rs) =>
      rs.map((r) =>
        ids.includes(r.id) && r.status === "paid"
          ? (n++, { ...r, status: "refunded", checkedIn: false })
          : r,
      ),
    );
    setConfirm(null);
    setPicked(new Set());
    toast(
      n
        ? `${n} booking${n > 1 ? "s" : ""} marked refunded`
        : "Only paid bookings can be refunded",
    );
  };
  const resend = (ids) =>
    toast(
      `Tickets re-sent for ${ids.length} booking${ids.length > 1 ? "s" : ""}`,
    );
  const exportCsv = (list) => {
    downloadCSV("tapntix-bookings.csv", [
      [
        "Order",
        "Customer",
        "Phone",
        "Email",
        "Event",
        "Tiers",
        "Amount (BDT)",
        "Method",
        "Date",
        "Status",
      ],
      ...list.map((r) => [
        r.id,
        r.name,
        r.phone,
        r.email,
        r.event,
        r.tiers,
        r.amount,
        r.method,
        day(r.date),
        r.status,
      ]),
    ]);
    toast(`Exported ${list.length} rows`);
  };

  const nums = [];
  for (let i = 1; i <= pages; i++)
    if (i === 1 || i === pages || Math.abs(i - cur) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");

  return (
    <div className="adm bk">
      <header className="adm__head">
        <h1 className="adm__title">
          Bookings <span>({inr(rows.length)})</span>
        </h1>
        <button
          type="button"
          className="adm-btn"
          onClick={() => exportCsv(filtered)}
        >
          Export CSV <Icon name="download" size={18} />
        </button>
      </header>

      <div className="bk-stats" role="group" aria-label="Filter by status">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={f.status === s}
            className={f.status === s ? "is-on" : ""}
            onClick={() => upd("status", f.status === s ? "" : s)}
          >
            <small>{s}</small>
            <b>{inr(counts[s])}</b>
          </button>
        ))}
      </div>

      <div className="adm-tools">
        <label className="adm-search">
          <Icon name="search" size={18} />
          <span className="sr-only">Search</span>
          <input
            value={f.q}
            onChange={(e) => upd("q", e.target.value)}
            placeholder="Search order ID, name, phone..."
          />
        </label>
        <select
          className="adm-select"
          aria-label="Event"
          value={f.event}
          onChange={(e) => upd("event", e.target.value)}
        >
          <option value="">Event</option>
          {EVENT_TITLES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          className="adm-select"
          aria-label="Status"
          value={f.status}
          onChange={(e) => upd("status", e.target.value)}
        >
          <option value="">Status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          className="adm-select"
          aria-label="Method"
          value={f.method}
          onChange={(e) => upd("method", e.target.value)}
        >
          <option value="">Method</option>
          {METHODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select
          className="adm-select"
          aria-label="Date"
          value={f.date}
          onChange={(e) => upd("date", e.target.value)}
        >
          <option value="">Date</option>
          {Object.entries(DATES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        {dirty && (
          <button
            type="button"
            className="adm-clear"
            onClick={() => {
              setF(EMPTY);
              setPage(1);
            }}
          >
            Clear all
          </button>
        )}
      </div>

      <div className="adm-table">
        <table>
          <thead>
            <tr>
              <th className="chk">
                <input
                  type="checkbox"
                  checked={allOnPage}
                  onChange={toggleAll}
                  aria-label="Select all on this page"
                />
              </th>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Event</th>
              <th>Tiers</th>
              <th className="num">Amount</th>
              <th>Method</th>
              <th>Date</th>
              <th>Status</th>
              <th className="num">Action</th>
            </tr>
          </thead>
          <tbody>
            {view.length === 0 && (
              <tr>
                <td colSpan={10} className="adm-empty">
                  No bookings match
                </td>
              </tr>
            )}
            {view.map((r) => (
              <FragmentRow
                key={r.id}
                r={r}
                picked={picked.has(r.id)}
                onPick={() => toggle(r.id)}
                open={open === r.id}
                onOpen={() => {
                  setOpen(open === r.id ? null : r.id);
                  setConfirm(null);
                }}
                confirm={confirm === r.id}
                onConfirm={() => setConfirm(r.id)}
                onRefund={() => refund([r.id])}
                onResend={() => resend([r.id])}
              />
            ))}
          </tbody>
        </table>
      </div>

      <footer className="bk-pager">
        <p>
          {filtered.length === 0 ? 0 : (cur - 1) * per + 1}–
          {Math.min(cur * per, filtered.length)} of {inr(filtered.length)}
        </p>
        <nav aria-label="Pages">
          {nums.map((n, i) =>
            n === "…" ? (
              <span key={`e${i}`}>…</span>
            ) : (
              <button
                key={n}
                type="button"
                className={n === cur ? "is-on" : ""}
                aria-current={n === cur ? "page" : undefined}
                onClick={() => {
                  setPage(n);
                  setPicked(new Set());
                }}
              >
                {n}
              </button>
            ),
          )}
        </nav>
        <label>
          Rows:{" "}
          <select
            className="adm-select"
            value={per}
            onChange={(e) => {
              setPer(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </footer>

      {picked.size > 0 && (
        <div className="adm-bar" role="region" aria-label="Bulk actions">
          <div className="adm-bar__in">
            <b className="bk-sel">{picked.size} selected</b>
            <button
              type="button"
              className="adm-btn"
              onClick={() => refund([...picked])}
            >
              Mark refunded
            </button>
            <button
              type="button"
              className="adm-btn"
              onClick={() => resend([...picked])}
            >
              Resend
            </button>
            <button
              type="button"
              className="adm-btn"
              onClick={() => exportCsv(rows.filter((r) => picked.has(r.id)))}
            >
              Export
            </button>
            <button
              type="button"
              className="adm-btn"
              onClick={() => setPicked(new Set())}
            >
              Clear
            </button>
          </div>
        </div>
      )}
      <Toast message={msg} />
    </div>
  );
}

function FragmentRow({
  r,
  picked,
  onPick,
  open,
  onOpen,
  confirm,
  onConfirm,
  onRefund,
  onResend,
}) {
  return (
    <>
      <tr className={picked ? "is-picked" : ""}>
        <td className="chk">
          <input
            type="checkbox"
            checked={picked}
            onChange={onPick}
            aria-label={`Select ${r.id}`}
          />
        </td>
        <td>{r.id}</td>
        <td>
          {r.name}
          <small>{r.phone}</small>
        </td>
        <td>{r.event}</td>
        <td>{r.tiers}</td>
        <td className="num">৳ {inr(r.amount)}</td>
        <td>{r.method}</td>
        <td>{day(r.date)}</td>
        <td>
          <span className={`adm-pill adm-pill--${r.status}`}>{r.status}</span>
        </td>
        <td className="num">
          <button
            type="button"
            className="bk-more"
            aria-expanded={open}
            aria-label={`Actions for ${r.id}`}
            onClick={onOpen}
          >
            <Icon name="more" size={20} />
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bk-open">
          <td />
          <td colSpan={9}>
            <div className="bk-open__in">
              <p>
                <b>{r.tiers}</b> •{" "}
                {r.checkedIn ? (
                  <span className="bk-in">Checked in</span>
                ) : (
                  "Not used"
                )}{" "}
                • {r.email}
              </p>
              <div>
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  onClick={onResend}
                  disabled={r.status !== "paid"}
                >
                  Resend tickets
                </button>
                {confirm ? (
                  <button
                    type="button"
                    className="adm-btn adm-btn--sm adm-btn--danger bk-confirm"
                    onClick={onRefund}
                  >
                    Confirm refund ৳ {inr(r.amount)}?
                  </button>
                ) : (
                  <button
                    type="button"
                    className="adm-btn adm-btn--sm"
                    onClick={onConfirm}
                    disabled={r.status !== "paid"}
                  >
                    Refund
                  </button>
                )}
                <Link to="/admin/users" className="adm-btn adm-btn--sm">
                  View user
                </Link>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
