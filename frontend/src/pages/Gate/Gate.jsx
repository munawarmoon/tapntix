import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import { EVENTS } from "../../data/mockEvents.js";
import { GATE_RECENT, GATE_START, GATE_TICKETS } from "../../data/gateMock.js";
import { dateParts } from "../../utils/format.js";
import "./Gate.css";

const hhmm = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const normalize = (raw) => String(raw).trim().toUpperCase().replace(/\s+/g, "");

export default function Gate() {
  const [params] = useSearchParams();
  const event = EVENTS.find((e) => e.slug === params.get("event")) || EVENTS[0];
  const d = dateParts(event.startsAt);

  const [tab, setTab] = useState("scan");
  const [gate, setGate] = useState("Gate A");
  const [db, setDb] = useState(GATE_TICKETS);
  const [checkedIn, setCheckedIn] = useState(GATE_START.checkedIn);
  const [scans, setScans] = useState(GATE_RECENT);
  const [result, setResult] = useState(null); // { type: 'valid' | 'used' | 'invalid', code, ... }
  const [manual, setManual] = useState("");
  const [cam, setCam] = useState("off"); // off | on | denied | unsupported
  const [facing, setFacing] = useState("environment");
  const [torch, setTorch] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const lockRef = useRef(false);
  const idRef = useRef(10);

  const remaining = GATE_START.total - checkedIn;
  const pct = Math.round((checkedIn / GATE_START.total) * 100);

  // ---- the one place that decides what a scan means (DEMO; the server does this later) ----
  const handleCode = useCallback(
    (raw) => {
      if (lockRef.current) return;
      const code = normalize(raw);
      if (!code) return;
      lockRef.current = true;
      const t = db[code];
      const time = hhmm();
      const log = (row) =>
        setScans((s) =>
          [{ id: ++idRef.current, time, code, gate, ...row }, ...s].slice(
            0,
            50,
          ),
        );

      if (!t) {
        setResult({ type: "invalid", code });
        log({ tier: "-", ok: false, note: "Not found" });
        navigator.vibrate?.([120, 60, 120]);
      } else if (t.usedAt) {
        setResult({ type: "used", code, ...t });
        log({ tier: t.tier, ok: false, note: `Already used ${t.usedAt}` });
        navigator.vibrate?.([120, 60, 120]);
      } else {
        const next = { ...db, [code]: { ...t, usedAt: time } };
        const entered = Object.values(next).filter(
          (x) => x.order === t.order && x.usedAt,
        ).length;
        setDb(next);
        setCheckedIn((n) => n + 1);
        setResult({ type: "valid", code, ...t, entered });
        log({ tier: t.tier, ok: true });
        navigator.vibrate?.(80);
      }
    },
    [db, gate],
  );

  const nextScan = () => {
    lockRef.current = false;
    setResult(null);
    setManual("");
  };
  const undo = () => {
    if (result?.type !== "valid") return;
    setDb((x) => ({
      ...x,
      [result.code]: { ...x[result.code], usedAt: null },
    }));
    setCheckedIn((n) => n - 1);
    setScans((s) => s.filter((r, i) => !(i === 0 && r.code === result.code)));
    nextScan();
  };

  // ---- camera ----
  const stopCamera = useCallback(() => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setTorch(false);
  }, []);

  const startCamera = useCallback(
    async (mode = facing) => {
      stopCamera();
      if (!navigator.mediaDevices?.getUserMedia) return setCam("unsupported");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCam("on");
        if ("BarcodeDetector" in window) {
          const det = new window.BarcodeDetector({ formats: ["qr_code"] });
          timerRef.current = setInterval(async () => {
            if (lockRef.current || !videoRef.current) return;
            try {
              const codes = await det.detect(videoRef.current);
              if (codes[0]) handleCode(codes[0].rawValue);
            } catch {
              /* frame not ready */
            }
          }, 350);
        }
      } catch {
        setCam("denied");
      }
    },
    [facing, handleCode, stopCamera],
  );

  useEffect(() => stopCamera, [stopCamera]);
  useEffect(() => {
    if (tab !== "scan" && cam === "on") {
      stopCamera();
      setCam("off");
    }
  }, [tab, cam, stopCamera]);

  const flip = () => {
    const m = facing === "environment" ? "user" : "environment";
    setFacing(m);
    startCamera(m);
  };
  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    try {
      await track.applyConstraints({ advanced: [{ torch: !torch }] });
      setTorch((t) => !t);
    } catch {
      /* torch not supported */
    }
  };

  const demo = (kind) => {
    nextScan();
    const unused = Object.entries(db).find(([, t]) => !t.usedAt)?.[0];
    setTimeout(
      () =>
        handleCode(
          kind === "valid"
            ? unused || "TPX-0000-00"
            : kind === "used"
              ? "TPX-4602-01"
              : "TPX-0000-00",
        ),
      0,
    );
  };

  return (
    <div className="g">
      <header className="g-top on-dark">
        <Link
          to="/admin/check-in"
          className="g-logo"
          aria-label="Leave scanner"
        >
          TAPNTI<span>X</span>
        </Link>
        <span className="g-tag">Gate scan</span>
        <label className="g-gate">
          <span className="sr-only">Gate</span>
          <select value={gate} onChange={(e) => setGate(e.target.value)}>
            {["Gate A", "Gate B", "Gate C"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </header>

      <section className="g-event">
        <h1>
          {event.title} {d.year}
        </h1>
        <p>
          {d.day} {d.month} • {event.venue}
        </p>
      </section>

      <dl className="g-stats">
        <div>
          <dt>Checked in</dt>
          <dd>{checkedIn}</dd>
        </div>
        <div>
          <dt>Remaining</dt>
          <dd>{remaining}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{GATE_START.total.toLocaleString("en-US")}</dd>
        </div>
      </dl>
      <div className="g-prog">
        <div
          role="meter"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checked in"
        >
          <i style={{ width: `${pct}%` }} />
        </div>
        <span>{pct}%</span>
      </div>

      <div className="g-body">
        {tab === "scan" && (
          <section
            className={`g-view ${result ? "is-locked" : ""}`}
            aria-label="Scanner"
          >
            <video
              ref={videoRef}
              muted
              playsInline
              className={cam === "on" ? "is-on" : ""}
            />
            <div className="g-frame" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <b />
            </div>
            {cam !== "on" && (
              <div className="g-view__msg">
                {cam === "denied" && (
                  <p>
                    Camera blocked. Allow camera access in your browser
                    settings, or use Manual code.
                  </p>
                )}
                {cam === "unsupported" && (
                  <p>This browser can’t open the camera. Use Manual code.</p>
                )}
                {(cam === "off" || cam === "denied") && (
                  <button type="button" onClick={() => startCamera()}>
                    <Icon name="camera" size={22} />{" "}
                    {cam === "denied" ? "Try again" : "Start camera"}
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              className="g-view__btn g-view__btn--l"
              onClick={toggleTorch}
              aria-pressed={torch}
              aria-label="Flashlight"
              disabled={cam !== "on"}
            >
              <Icon
                name="flash"
                size={22}
                fill={torch ? "currentColor" : "none"}
              />
            </button>
            <button
              type="button"
              className="g-view__btn g-view__btn--r"
              onClick={flip}
              aria-label="Switch camera"
              disabled={cam !== "on"}
            >
              <Icon name="refresh" size={22} />
            </button>
            <p className="g-view__hint">
              {result ? "Scan paused" : "Align QR within frame"}
            </p>
          </section>
        )}

        {tab === "manual" && (
          <form
            className="g-manual"
            onSubmit={(e) => {
              e.preventDefault();
              nextScan();
              setTimeout(() => handleCode(manual), 0);
            }}
          >
            <label htmlFor="g-code">Ticket code</label>
            <div>
              <input
                id="g-code"
                value={manual}
                onChange={(e) => setManual(e.target.value)}
                placeholder="TPX-4821-01"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck="false"
                disabled={!!result}
              />
              <button type="submit" disabled={!!result || !manual.trim()}>
                Check
              </button>
            </div>
          </form>
        )}

        {tab !== "log" && (
          <div className="g-result-wrap" aria-live="assertive">
            {result && (
              <section
                className={`g-result g-result--${result.type}`}
                key={result.code + result.type}
              >
                <h2>
                  {result.type === "valid" && (
                    <>
                      <Icon name="check" size={44} strokeWidth={4} /> Valid •
                      Entry OK
                    </>
                  )}
                  {result.type === "used" && (
                    <>
                      <Icon name="x" size={44} strokeWidth={4} /> Already used
                    </>
                  )}
                  {result.type === "invalid" && (
                    <>
                      <Icon name="x" size={44} strokeWidth={4} /> Not valid
                    </>
                  )}
                </h2>
                <p className="g-result__code">{result.code}</p>
                {result.type !== "invalid" ? (
                  <ul>
                    <li>Tier: {result.tier}</li>
                    <li>Holder: {result.holder}</li>
                    <li>
                      Order #{result.order} •{" "}
                      {result.type === "valid"
                        ? result.entered
                        : Object.values(db).filter(
                            (x) => x.order === result.order && x.usedAt,
                          ).length}{" "}
                      of {result.of} entered
                    </li>
                    {result.type === "used" && (
                      <li>First scanned at {result.usedAt}</li>
                    )}
                  </ul>
                ) : (
                  <ul>
                    <li>
                      This code is not in our system. Check the code or send the
                      guest to the help desk.
                    </li>
                  </ul>
                )}
                <div className="g-result__btns">
                  <button
                    type="button"
                    className="g-next"
                    onClick={nextScan}
                    autoFocus
                  >
                    Next scan <Icon name="arrow" size={20} />
                  </button>
                  {result.type === "valid" && (
                    <button type="button" className="g-undo" onClick={undo}>
                      Undo
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        {tab === "scan" && (
          <details className="g-demo">
            <summary>Demo scans (remove later)</summary>
            <div>
              <button type="button" onClick={() => demo("valid")}>
                Valid
              </button>
              <button type="button" onClick={() => demo("used")}>
                Already used
              </button>
              <button type="button" onClick={() => demo("invalid")}>
                Invalid
              </button>
            </div>
          </details>
        )}

        <section className="g-recent" aria-labelledby="g-rec">
          <h2 id="g-rec">{tab === "log" ? "Scan log" : "Recent scans"}</h2>
          <ul>
            {(tab === "log" ? scans : scans.slice(0, 5)).map((s) => (
              <li key={s.id} className={s.ok ? "" : "is-bad"}>
                <time>{s.time}</time>
                <code>{s.code}</code>
                <span>{s.ok ? s.tier : s.note}</span>
                <Icon name={s.ok ? "check" : "x"} size={18} strokeWidth={3.5} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <nav className="g-tabs" aria-label="Scanner mode">
        {[
          ["scan", "Scan"],
          ["manual", "Manual code"],
          ["log", "Log"],
        ].map(([k, l]) => (
          <button
            key={k}
            type="button"
            className={tab === k ? "is-on" : ""}
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
          >
            {l}
          </button>
        ))}
      </nav>
    </div>
  );
}
