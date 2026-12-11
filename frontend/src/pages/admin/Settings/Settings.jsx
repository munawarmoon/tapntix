import { useState } from "react";
import Toast from "../../../components/ui/Toast.jsx";
import { useToast } from "../../../utils/hooks.js";
import "../admin-shared.css";
import "./Settings.css";

// Stored in the browser for now. Replace with GET/PUT /api/admin/settings
const KEY = "tapntix:settings";
const DEFAULTS = {
  fee: "10",
  holdMinutes: "10",
  maxPerOrder: "8",
  supportEmail: "support@tapntix.com",
  bkash: true,
  nagad: true,
  rocket: true,
  card: true,
  maintenance: false,
};
const load = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return DEFAULTS;
  }
};

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="st-toggle">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <i aria-hidden="true" />
    </label>
  );
}

export default function Settings() {
  const [s, setS] = useState(load);
  const [errs, setErrs] = useState({});
  const [msg, toast] = useToast();
  const set = (k) => (v) => setS((x) => ({ ...x, [k]: v }));
  const num = (k) => (e) => set(k)(e.target.value);

  const save = () => {
    const e = {};
    if (!(Number(s.fee) >= 0 && Number(s.fee) <= 30)) e.fee = "Enter 0 to 30";
    if (!(Number(s.holdMinutes) >= 5 && Number(s.holdMinutes) <= 30))
      e.holdMinutes = "Enter 5 to 30";
    if (!(Number(s.maxPerOrder) >= 1 && Number(s.maxPerOrder) <= 20))
      e.maxPerOrder = "Enter 1 to 20";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.supportEmail))
      e.supportEmail = "Enter a valid email";
    if (!(s.bkash || s.nagad || s.rocket || s.card))
      e.methods = "Keep at least one payment method on";
    setErrs(e);
    if (Object.keys(e).length)
      return toast("Please fix the highlighted fields");
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* storage blocked */
    }
    toast("Settings saved");
  };

  const field = (k, label, suffix, hint) => (
    <div className={`st-field ${errs[k] ? "has-error" : ""}`}>
      <label htmlFor={`st-${k}`}>{label}</label>
      <div>
        <input
          id={`st-${k}`}
          inputMode="numeric"
          value={s[k]}
          onChange={num(k)}
          aria-invalid={!!errs[k]}
        />
        <span>{suffix}</span>
      </div>
      {hint && <small>{hint}</small>}
      {errs[k] && <p role="alert">{errs[k]}</p>}
    </div>
  );

  return (
    <div className="adm">
      <header className="adm__head">
        <h1 className="adm__title">Settings</h1>
        <button type="button" className="adm-btn adm-btn--lime" onClick={save}>
          Save changes
        </button>
      </header>
      <div className="st-grid">
        <section className="adm-card">
          <h2 className="adm-card__bar">Pricing &amp; limits</h2>
          <div className="st-body">
            {field(
              "fee",
              "Service fee",
              "%",
              "Added on top of the ticket price.",
            )}
            {field(
              "holdMinutes",
              "Ticket hold time",
              "min",
              "How long tickets are reserved during checkout.",
            )}
            {field("maxPerOrder", "Max tickets per order", "tickets")}
            <div className={`st-field ${errs.supportEmail ? "has-error" : ""}`}>
              <label htmlFor="st-email">Support email</label>
              <div>
                <input
                  id="st-email"
                  type="email"
                  value={s.supportEmail}
                  onChange={(e) => set("supportEmail")(e.target.value)}
                  aria-invalid={!!errs.supportEmail}
                />
              </div>
              {errs.supportEmail && <p role="alert">{errs.supportEmail}</p>}
            </div>
          </div>
        </section>
        <section className="adm-card">
          <h2 className="adm-card__bar">Payment methods</h2>
          <div className="st-body">
            <Toggle label="bKash" checked={s.bkash} onChange={set("bkash")} />
            <Toggle label="Nagad" checked={s.nagad} onChange={set("nagad")} />
            <Toggle
              label="Rocket"
              checked={s.rocket}
              onChange={set("rocket")}
            />
            <Toggle label="Card" checked={s.card} onChange={set("card")} />
            {errs.methods && (
              <p className="st-err" role="alert">
                {errs.methods}
              </p>
            )}
          </div>
        </section>
        <section className="adm-card">
          <h2 className="adm-card__bar">Site</h2>
          <div className="st-body">
            <Toggle
              label="Maintenance mode"
              hint="Visitors see a notice, admins can still sign in."
              checked={s.maintenance}
              onChange={set("maintenance")}
            />
          </div>
        </section>
      </div>
      <Toast message={msg} />
    </div>
  );
}
