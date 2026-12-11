import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import Marquee from "../../components/layout/Marquee.jsx";
import "./NotFound.css";

export default function NotFound() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/events?q=${encodeURIComponent(term)}` : "/events");
  };

  return (
    <div className="nf">
      <section className="nf__stage container">
        <div className="nf__art" role="img" aria-label="404, torn ticket stubs">
          <div className="nf__piece nf__piece--l">
            <small>TAPNTIX</small>
            <b>4</b>
            <i />
          </div>
          <div className="nf__piece nf__piece--m">
            <b>0</b>
          </div>
          <div className="nf__piece nf__piece--r">
            <b>4</b>
            <small>EVENTS</small>
            <i />
          </div>
        </div>

        <div className="nf__copy">
          <h1 className="nf__title">
            <span>Wrong</span>
            <span className="nf__mark">Gate.</span>
          </h1>
          <p className="nf__text">
            This page doesn’t exist, was moved, or the event is already over.
          </p>
          <p className="nf__code">
            Admit: nobody • Seat: none • Error code 404
          </p>

          <form className="nf__search" onSubmit={search} role="search">
            <label className="sr-only" htmlFor="nf-q">
              Search for an event
            </label>
            <input
              id="nf-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search for an event instead..."
            />
            <button type="submit" aria-label="Search">
              <Icon name="search" size={24} />
            </button>
          </form>

          <div className="nf__cta">
            <Link to="/" className="btn btn--dark">
              Back to home <Icon name="arrow" size={18} />
            </Link>
            <Link to="/events" className="btn btn--outline">
              Explore events
            </Link>
          </div>
        </div>
      </section>

      <Marquee
        dot={false}
        items={[
          "Lost?",
          "Try concerts",
          "Try comedy",
          "Try sports",
          "Try workshops",
        ]}
      />
    </div>
  );
}
