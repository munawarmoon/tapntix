import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import Placeholder from "../../components/ui/Placeholder.jsx";
import Marquee from "../../components/layout/Marquee.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { isEmail, isName, isPassword, isPhone } from "../../utils/validate.js";
import "./Auth.css";

const COPY = {
  login: {
    l1: "Show your",
    l2: "Pass.",
    sub: "Log in to see your tickets, or create an account in 30 seconds.",
    stub: "TPX • Member pass • 2026",
    ticks: ["Tap in", "Book fast", "Go"],
  },
  register: {
    l1: "Get your",
    l2: "Pass.",
    sub: "One account for every concert, match and show. Takes about 30 seconds.",
    stub: "TPX • Member pass • 2026",
    ticks: ["Tap in", "Book fast", "Go"],
  },
  admin: {
    l1: "Backstage",
    l2: "Pass.",
    sub: "Staff only. Sign in to manage events, bookings and the gate.",
    stub: "TPX • Staff pass • 2026",
    ticks: ["Staff only", "Scan", "Check", "Go"],
  },
};

function Input({ id, label, error, right, ...rest }) {
  return (
    <div className={`au-field ${error ? "has-error" : ""}`}>
      <div className="au-field__row">
        <input
          id={id}
          placeholder=" "
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          {...rest}
        />
        <label htmlFor={id}>{label}</label>
        {right}
      </div>
      {error && (
        <p id={`${id}-e`} className="au-field__err" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Auth({ mode = "login" }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const copy = COPY[mode];
  const isAdmin = mode === "admin";
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    identifier: "",
    password: "",
  });
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({});
  const [formErr, setFormErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const next = loc.state?.from || (isAdmin ? "/admin" : "/");
  if (user && (!isAdmin || user.role === "admin"))
    return <Navigate to={isAdmin ? "/admin" : next} replace />;

  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.value }));
    setFormErr("");
  };
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const rules = {
    name: [isName(f.name), "Enter your full name"],
    phone: [isPhone(f.phone), "Enter a valid mobile number, e.g. 1712345678"],
    email: [isEmail(f.email), "Enter a valid email address"],
    identifier: [
      f.identifier.trim().length > 3,
      isAdmin ? "Enter your staff email" : "Enter your phone or email",
    ],
    password: [isPassword(f.password), "Use at least 6 characters"],
  };
  const err = (k) => (touched[k] && !rules[k][0] ? rules[k][1] : "");
  const fields =
    mode === "register"
      ? ["name", "phone", "email", "password"]
      : ["identifier", "password"];

  const submit = (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(fields.map((k) => [k, true])));
    const bad = fields.find((k) => !rules[k][0]);
    if (bad) {
      document.getElementById(`au-${bad}`)?.focus();
      return;
    }
    setBusy(true);
    // fake network delay so the button state is visible. Replace with the API call.
    setTimeout(() => {
      const res =
        mode === "register"
          ? register(f)
          : login(f.identifier, f.password, { adminOnly: isAdmin });
      setBusy(false);
      if (!res.ok) {
        setFormErr(res.error);
        return;
      }
      navigate(
        res.user.role === "admin" && !loc.state?.from ? "/admin" : next,
        { replace: true },
      );
    }, 600);
  };

  return (
    <>
      <div className={`au ${isAdmin ? "au--admin" : ""}`}>
        <section className="au__copy">
          <h1 className="au__title">
            <span>{copy.l1}</span>
            <span className="au__mark">{copy.l2}</span>
          </h1>
          <p className="au__sub">{copy.sub}</p>
          <div className="au__art" aria-hidden="true">
            <Placeholder tone={isAdmin ? "lime" : "dark"} />
          </div>
        </section>

        <section
          className="au__ticket-wrap"
          aria-label={mode === "register" ? "Create account" : "Log in"}
        >
          <div className="au__tabs" role="tablist">
            {isAdmin ? (
              <span className="au__tab is-on" role="tab" aria-selected="true">
                Staff log in
              </span>
            ) : (
              <>
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={mode === "login"}
                  className={`au__tab ${mode === "login" ? "is-on" : ""}`}
                  state={loc.state}
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected={mode === "register"}
                  className={`au__tab ${mode === "register" ? "is-on" : ""}`}
                  state={loc.state}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <div className="au__ticket">
            <form className="au__form" onSubmit={submit} noValidate key={mode}>
              <p className="au__admit">
                {isAdmin ? "Admit one • Staff" : "Admit one"}
              </p>

              {mode === "register" && (
                <>
                  <Input
                    id="au-name"
                    label="Full name"
                    autoComplete="name"
                    value={f.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                    error={err("name")}
                  />
                  <Input
                    id="au-phone"
                    label="Phone (+880)"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={f.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    error={err("phone")}
                  />
                  <Input
                    id="au-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={f.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                    error={err("email")}
                  />
                </>
              )}
              {mode !== "register" && (
                <Input
                  id="au-identifier"
                  label={isAdmin ? "Staff email" : "Phone or email"}
                  autoComplete="username"
                  value={f.identifier}
                  onChange={set("identifier")}
                  onBlur={blur("identifier")}
                  error={err("identifier")}
                />
              )}

              <Input
                id="au-password"
                label="Password"
                type={show ? "text" : "password"}
                autoComplete={
                  mode === "register" ? "new-password" : "current-password"
                }
                value={f.password}
                onChange={set("password")}
                onBlur={blur("password")}
                error={err("password")}
                right={
                  <button
                    type="button"
                    className="au-show"
                    aria-pressed={show}
                    onClick={() => setShow((s) => !s)}
                  >
                    <span className="au-show__sw" aria-hidden="true">
                      <i />
                    </span>{" "}
                    {show ? "Hide" : "Show"}
                  </button>
                }
              />

              {mode !== "register" && !isAdmin && (
                <button
                  type="button"
                  className="au__link"
                  onClick={() =>
                    setInfo(
                      "Password reset by SMS / email arrives with the backend.",
                    )
                  }
                >
                  Forgot password?
                </button>
              )}
              {formErr && (
                <p className="au__error" role="alert">
                  <Icon name="alert" size={18} /> {formErr}
                </p>
              )}

              <button
                type="submit"
                className={`au__submit ${busy ? "is-busy" : ""}`}
                disabled={busy}
              >
                {busy ? (
                  "Checking"
                ) : (
                  <>
                    {mode === "register" ? "Create account" : "Log in"}{" "}
                    <Icon name="arrow" size={20} />
                  </>
                )}
              </button>

              {!isAdmin && (
                <>
                  <p className="au__or">
                    <span>or</span>
                  </p>
                  <button
                    type="button"
                    className="au__google"
                    onClick={() =>
                      setInfo(
                        "Google sign-in is connected when the backend is ready.",
                      )
                    }
                  >
                    Continue with Google
                  </button>
                  <p className="au__switch">
                    {mode === "login" ? (
                      <>
                        New here?{" "}
                        <Link to="/register" state={loc.state}>
                          Create account
                        </Link>
                      </>
                    ) : (
                      <>
                        Already have an account?{" "}
                        <Link to="/login" state={loc.state}>
                          Log in
                        </Link>
                      </>
                    )}
                  </p>
                </>
              )}
              {isAdmin && (
                <p className="au__switch">
                  Authorised staff only. Sign-in attempts are logged.
                </p>
              )}
              {info && (
                <p className="au__info" role="status">
                  {info}
                </p>
              )}
              {/* DEMO ONLY. Delete this block when real auth exists. */}
              <p className="au__demo">
                Demo:{" "}
                {isAdmin
                  ? "admin@tapntix.com / admin123"
                  : "rafiul@email.com / password123"}
              </p>
            </form>

            <div className="au__stub" aria-hidden="true">
              <span>{copy.stub}</span>
              <i />
            </div>
          </div>
        </section>
      </div>
      <Marquee dot={false} items={copy.ticks} speed={22} />
    </>
  );
}
