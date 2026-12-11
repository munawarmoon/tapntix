import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../../../components/ui/Icon.jsx";
import Toast from "../../../components/ui/Toast.jsx";
import EventCard from "../../../components/events/EventCard.jsx";
import { CITIES } from "../../../data/mockEvents.js";
import {
  CATEGORY_OPTIONS,
  loadAdminEvents,
  newDraft,
  saveAdminEvent,
} from "../../../data/adminEvents.js";
import { useToast } from "../../../utils/hooks.js";
import "../admin-shared.css";
import "./NewEvent.css";

const STEPS = [
  ["basics", "Basics"],
  ["schedule", "Schedule"],
  ["tickets", "Tickets"],
  ["media", "Media"],
  ["review", "Review"],
];
const MAX_POSTER = 5 * 1024 * 1024;

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const clock = (ts) =>
  new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

/** Returns { key: message } for everything that blocks publishing. */
function validate(e, hasPoster) {
  const x = {};
  if (e.title.trim().length < 3)
    x.title = "Give the event a title (3+ characters)";
  if (!e.venue.trim()) x.venue = "Enter the venue name";
  if (!e.date) x.date = "Pick a date";
  else if (e.date < todayStr()) x.date = "The date is in the past";
  if (!e.startTime) x.startTime = "Pick a start time";
  if (e.gatesTime && e.startTime && e.gatesTime > e.startTime)
    x.gatesTime = "Gates must open before the start";
  if (e.tiers.length === 0) x.tiers = "Add at least one ticket tier";
  e.tiers.forEach((t) => {
    if (!t.name.trim()) x[`${t.id}-name`] = "Name?";
    if (!(Number(t.price) > 0)) x[`${t.id}-price`] = "Price must be above 0";
    if (!(Number(t.qty) >= 1)) x[`${t.id}-qty`] = "Quantity must be 1 or more";
    if (!(Number(t.limit) >= 1 && Number(t.limit) <= 10))
      x[`${t.id}-limit`] = "Limit must be 1 to 10";
  });
  if (!hasPoster) x.poster = "Add a poster image";
  return x;
}

export default function NewEvent() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [ev, setEv] = useState(
    () =>
      loadAdminEvents().find((e) => e.id === params.get("draft")) || newDraft(),
  );
  const [poster, setPoster] = useState(null); // { url, name }
  const [posterErr, setPosterErr] = useState("");
  const [drag, setDrag] = useState(false);
  const [tried, setTried] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [artist, setArtist] = useState("");
  const [active, setActive] = useState("basics");
  const [msg, toast] = useToast();
  const fileRef = useRef(null);
  const first = useRef(true);

  const errors = useMemo(() => validate(ev, !!poster), [ev, poster]);
  const shown = (k) => (tried ? errors[k] : "");

  const patch = (p) => setEv((s) => ({ ...s, ...p }));
  const patchTier = (id, p) =>
    setEv((s) => ({
      ...s,
      tiers: s.tiers.map((t) => (t.id === id ? { ...t, ...p } : t)),
    }));

  // autosave draft 1.5s after the last change
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setDirty(true);
    const t = setTimeout(() => {
      saveAdminEvent({
        ...ev,
        posterName: poster?.name || ev.posterName,
        updatedAt: Date.now(),
      });
      setSavedAt(Date.now());
      setDirty(false);
    }, 1500);
    return () => clearTimeout(t);
  }, [ev, poster]);

  // highlight the step that is on screen
  useEffect(() => {
    const els = STEPS.map(([id]) => document.getElementById(`ne-${id}`)).filter(
      Boolean,
    );
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (vis) setActive(vis.target.id.replace("ne-", ""));
      },
      { rootMargin: "-120px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(
    () => () => poster?.url && URL.revokeObjectURL(poster.url),
    [poster],
  );

  const takeFile = (file) => {
    setPosterErr("");
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return setPosterErr("Please choose an image file");
    if (file.size > MAX_POSTER)
      return setPosterErr("Image is larger than 5 MB");
    setPoster({ url: URL.createObjectURL(file), name: file.name });
  };

  const addTier = () =>
    patch({
      tiers: [
        ...ev.tiers,
        { id: `t${Date.now()}`, name: "", price: "", qty: "", limit: "4" },
      ],
    });
  const addArtist = () => {
    const n = artist.trim();
    if (!n || ev.lineup.some((a) => a.name.toLowerCase() === n.toLowerCase()))
      return;
    patch({
      lineup: [...ev.lineup, { name: n, headliner: ev.lineup.length === 0 }],
    });
    setArtist("");
  };
  const setHeadliner = (name) =>
    patch({
      lineup: ev.lineup.map((a) => ({
        ...a,
        headliner: a.name === name ? !a.headliner : false,
      })),
    });

  const saveDraft = () => {
    saveAdminEvent({
      ...ev,
      status: "draft",
      posterName: poster?.name || ev.posterName,
      updatedAt: Date.now(),
    });
    setSavedAt(Date.now());
    setDirty(false);
    toast("Draft saved");
  };
  const publish = () => {
    setTried(true);
    const keys = Object.keys(errors);
    if (keys.length) {
      toast(
        `${keys.length} thing${keys.length > 1 ? "s" : ""} to fix before publishing`,
      );
      const k = keys[0];
      const target = k.includes("-")
        ? document.getElementById(`ne-${k}`)
        : document.getElementById(`ne-f-${k}`);
      target?.focus();
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    saveAdminEvent({
      ...ev,
      status: "published",
      posterName: poster?.name || "",
      updatedAt: Date.now(),
    });
    navigate("/admin/events?published=1");
  };

  const checks = [
    ["Title and venue", !errors.title && !errors.venue],
    ["Date and times", !errors.date && !errors.startTime && !errors.gatesTime],
    [
      "Ticket tiers priced",
      !errors.tiers && !Object.keys(errors).some((k) => k.startsWith("t")),
    ],
    ["Poster uploaded", !errors.poster],
  ];
  const previewEvent = {
    id: 0,
    slug: "preview",
    title: ev.title || "Your event title",
    category: ev.category,
    city: ev.city,
    venue: ev.venue || "Venue",
    startsAt:
      ev.date && ev.startTime
        ? `${ev.date}T${ev.startTime}:00+06:00`
        : "2026-12-20T19:00:00+06:00",
    price:
      Math.min(...ev.tiers.map((t) => Number(t.price) || Infinity)) === Infinity
        ? 0
        : Math.min(...ev.tiers.map((t) => Number(t.price) || Infinity)),
    status: "on_sale",
    tone: "dark",
    image: poster?.url || null,
  };

  const err = (k) =>
    shown(k) ? (
      <p className="ne-err" role="alert">
        {errors[k]}
      </p>
    ) : null;
  const stepDone = {
    basics: !errors.title && !errors.venue,
    schedule: !errors.date && !errors.startTime && !errors.gatesTime,
    tickets: checks[2][1],
    media: !errors.poster,
    review: false,
  };

  return (
    <div className="adm ne">
      <Link to="/admin/events" className="ne-back">
        <Icon name="arrow" size={16} className="flip" /> <u>All events</u>
      </Link>
      <header className="adm__head">
        <h1 className="adm__title">New event</h1>
        <div className="ne-head-btns">
          <button type="button" className="adm-btn" onClick={saveDraft}>
            Save draft
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--lime"
            onClick={publish}
          >
            Publish <Icon name="arrow" size={18} />
          </button>
        </div>
      </header>

      <nav className="ne-steps" aria-label="Form steps">
        {STEPS.map(([id, label], i) => (
          <a
            key={id}
            href={`#ne-${id}`}
            className={`${active === id ? "is-on" : ""} ${stepDone[id] ? "is-done" : ""}`}
            aria-current={active === id ? "step" : undefined}
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById(`ne-${id}`)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <span>
              {stepDone[id] ? (
                <Icon name="check" size={14} strokeWidth={4} />
              ) : (
                `0${i + 1}`
              )}
            </span>
            <em>{label}</em>
          </a>
        ))}
      </nav>

      {/* 01 */}
      <section className="ne-sec" id="ne-basics" aria-labelledby="h-basics">
        <h2 id="h-basics">
          <span>01</span>
          <small>Basics</small>
        </h2>
        <div className="ne-body">
          <div className="ne-field">
            <label htmlFor="ne-f-title">Event title</label>
            <input
              id="ne-f-title"
              value={ev.title}
              onChange={(e) => patch({ title: e.target.value })}
              aria-invalid={!!shown("title")}
            />
            {err("title")}
          </div>
          <fieldset className="ne-chips">
            <legend className="sr-only">Category</legend>
            {CATEGORY_OPTIONS.map(([k, l]) => (
              <label key={k} className={ev.category === k ? "is-on" : ""}>
                <input
                  type="radio"
                  name="cat"
                  checked={ev.category === k}
                  onChange={() => patch({ category: k })}
                />
                {l}
              </label>
            ))}
          </fieldset>
          <div className="ne-field">
            <label htmlFor="ne-f-city">City</label>
            <select
              id="ne-f-city"
              value={ev.city}
              onChange={(e) => patch({ city: e.target.value })}
            >
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="ne-field ne-field--box">
            <label htmlFor="ne-f-venue">Venue name</label>
            <input
              id="ne-f-venue"
              value={ev.venue}
              onChange={(e) => patch({ venue: e.target.value })}
              aria-invalid={!!shown("venue")}
            />
            {err("venue")}
          </div>
        </div>
      </section>

      {/* 02 */}
      <section className="ne-sec" id="ne-schedule" aria-labelledby="h-schedule">
        <h2 id="h-schedule">
          <span>02</span>
          <small>Schedule</small>
        </h2>
        <div className="ne-body ne-3">
          <div className="ne-field">
            <label htmlFor="ne-f-date">Date</label>
            <input
              id="ne-f-date"
              type="date"
              min={todayStr()}
              value={ev.date}
              onChange={(e) => patch({ date: e.target.value })}
              aria-invalid={!!shown("date")}
            />
            {err("date")}
          </div>
          <div className="ne-field">
            <label htmlFor="ne-f-startTime">Start time</label>
            <input
              id="ne-f-startTime"
              type="time"
              value={ev.startTime}
              onChange={(e) => patch({ startTime: e.target.value })}
              aria-invalid={!!shown("startTime")}
            />
            {err("startTime")}
          </div>
          <div className="ne-field">
            <label htmlFor="ne-f-gatesTime">Gates open</label>
            <input
              id="ne-f-gatesTime"
              type="time"
              value={ev.gatesTime}
              onChange={(e) => patch({ gatesTime: e.target.value })}
              aria-invalid={!!shown("gatesTime")}
            />
            {err("gatesTime")}
          </div>
        </div>
      </section>

      {/* 03 */}
      <section className="ne-sec" id="ne-tickets" aria-labelledby="h-tickets">
        <h2 id="h-tickets">
          <span>03</span>
          <small>Tickets</small>
        </h2>
        <div className="ne-body">
          <div className="ne-tiers" role="table" aria-label="Ticket tiers">
            <div className="ne-tiers__row ne-tiers__head" role="row">
              <span role="columnheader">Tier name</span>
              <span role="columnheader">Price ৳</span>
              <span role="columnheader">Quantity</span>
              <span role="columnheader">Per order limit</span>
              <span />
            </div>
            {ev.tiers.map((t) => (
              <div className="ne-tiers__row" role="row" key={t.id}>
                {[
                  ["name", "Tier name", "text"],
                  ["price", "Price", "number"],
                  ["qty", "Quantity", "number"],
                  ["limit", "Per order limit", "number"],
                ].map(([f, l, type]) => (
                  <div key={f} role="cell">
                    <input
                      id={`ne-${t.id}-${f}`}
                      aria-label={`${l} for ${t.name || "tier"}`}
                      type={type}
                      min={type === "number" ? 1 : undefined}
                      inputMode={type === "number" ? "numeric" : undefined}
                      value={t[f]}
                      placeholder={l}
                      onChange={(e) => patchTier(t.id, { [f]: e.target.value })}
                      aria-invalid={!!shown(`${t.id}-${f}`)}
                    />
                    {shown(`${t.id}-${f}`) && (
                      <p className="ne-err" role="alert">
                        {errors[`${t.id}-${f}`]}
                      </p>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="ne-trash"
                  aria-label={`Remove ${t.name || "tier"}`}
                  onClick={() =>
                    patch({ tiers: ev.tiers.filter((x) => x.id !== t.id) })
                  }
                >
                  <Icon name="trash" size={20} />
                </button>
              </div>
            ))}
            <button type="button" className="ne-add" onClick={addTier}>
              + Add tier
            </button>
          </div>
          {err("tiers")}
          <label className="ne-switch">
            <span>Seated event</span>
            <input
              type="checkbox"
              role="switch"
              checked={ev.seated}
              onChange={(e) => patch({ seated: e.target.checked })}
            />
            <i aria-hidden="true" />
          </label>
          {ev.seated && (
            <p className="ne-note">
              Seat maps arrive in a later version. For now tickets are general
              admission per tier.
            </p>
          )}
        </div>
      </section>

      {/* 04 */}
      <section className="ne-sec" id="ne-media" aria-labelledby="h-media">
        <h2 id="h-media">
          <span>04</span>
          <small>Media</small>
        </h2>
        <div className="ne-body">
          <label className="ne-switch">
            <span>Featured on home</span>
            <input
              type="checkbox"
              role="switch"
              checked={ev.featured}
              onChange={(e) => patch({ featured: e.target.checked })}
            />
            <i aria-hidden="true" />
          </label>

          <div
            className={`ne-drop ${drag ? "is-drag" : ""} ${poster ? "has-file" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              takeFile(e.dataTransfer.files[0]);
            }}
          >
            {poster ? (
              <img src={poster.url} alt="Poster preview" />
            ) : (
              <p>
                <Icon name="upload" size={26} />
                <span>Drop poster here • 16:9 • max 5 MB</span>
              </p>
            )}
            <button
              type="button"
              className="adm-btn adm-btn--sm"
              onClick={() => fileRef.current?.click()}
              id="ne-f-poster"
            >
              {poster ? "Replace" : "Choose file"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => takeFile(e.target.files[0])}
            />
          </div>
          {posterErr && (
            <p className="ne-err" role="alert">
              {posterErr}
            </p>
          )}
          {err("poster")}
          {ev.posterName && !poster && (
            <p className="ne-note">
              Last saved poster: {ev.posterName}. Choose it again to attach it
              (files are not stored in drafts yet).
            </p>
          )}

          <div className="ne-lineup">
            <p className="ne-lineup__h">Lineup (optional)</p>
            <div className="ne-lineup__add">
              <input
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && (e.preventDefault(), addArtist())
                }
                placeholder="Artist name"
                aria-label="Artist name"
              />
              <button type="button" className="adm-btn" onClick={addArtist}>
                Add
              </button>
            </div>
            {ev.lineup.length > 0 && (
              <ul>
                {ev.lineup.map((a) => (
                  <li key={a.name} className={a.headliner ? "is-head" : ""}>
                    <button
                      type="button"
                      aria-pressed={!!a.headliner}
                      onClick={() => setHeadliner(a.name)}
                      title="Toggle headliner"
                    >
                      {a.name}
                      {a.headliner && <b> • Headliner</b>}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${a.name}`}
                      onClick={() =>
                        patch({
                          lineup: ev.lineup.filter((x) => x.name !== a.name),
                        })
                      }
                    >
                      <Icon name="x" size={16} strokeWidth={3} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* 05 */}
      <section className="ne-sec" id="ne-review" aria-labelledby="h-review">
        <h2 id="h-review">
          <span>05</span>
          <small>Review</small>
        </h2>
        <div className="ne-body ne-review">
          <ul className="ne-checks">
            {checks.map(([l, ok]) => (
              <li key={l} className={ok ? "is-ok" : ""}>
                <span aria-hidden="true">
                  {ok && <Icon name="check" size={16} strokeWidth={4} />}
                </span>
                {l}
                <em className="sr-only">{ok ? " done" : " missing"}</em>
              </li>
            ))}
          </ul>
          <div className="ne-preview" aria-label="Live preview">
            <p>Live preview</p>
            <div
              ref={(el) => {
                if (el) el.inert = true;
              }}
              className="ne-preview__card"
            >
              <EventCard event={previewEvent} variant="grid" />
            </div>
          </div>
        </div>
      </section>

      <div className="adm-bar">
        <div className="adm-bar__in ne-foot">
          <p>
            {dirty
              ? "Unsaved changes"
              : savedAt
                ? `Autosaved ${clock(savedAt)}`
                : "No changes yet"}
          </p>
          <button
            type="button"
            className="adm-btn adm-btn--lime"
            onClick={publish}
          >
            Publish event <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
      <Toast message={msg} />
    </div>
  );
}
