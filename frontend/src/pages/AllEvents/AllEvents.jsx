import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/ui/Icon.jsx";
import EventCard from "../../components/events/EventCard.jsx";
import { CATEGORIES, CITIES, EVENTS } from "../../data/mockEvents.js";
import {
  DATE_RANGES,
  PRICE_RANGES,
  filterEvents,
  sortEvents,
} from "../../utils/events.js";
import "./AllEvents.css";

const PAGE_SIZE = 9;
const SORTS = {
  date: "Upcoming",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

function Select({ label, name, value, onChange, options, anyLabel }) {
  return (
    <label className="ae-select">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(name, e.target.value)}>
        {anyLabel && <option value="">{anyLabel}</option>}
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function AllEvents() {
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState("grid");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // the URL is the single source of truth, so links from Home / Navbar / Footer just work
  const filters = {
    q: params.get("q") || "",
    category: params.get("category") || "",
    city: params.get("city") || "",
    when: params.get("when") || "",
    price: params.get("price") || "",
  };
  const sort = params.get("sort") || "date";

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && !(key === "sort" && value === "date")) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
    setVisible(PAGE_SIZE);
  };
  const clearAll = () => {
    setParams({}, { replace: true });
    setVisible(PAGE_SIZE);
  };

  const results = useMemo(
    () => sortEvents(filterEvents(EVENTS, filters), sort),
    [params],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = results.slice(0, visible);

  const chips = [
    filters.q && { key: "q", label: `“${filters.q}”` },
    filters.category && {
      key: "category",
      label:
        CATEGORIES.find((c) => c.key === filters.category)?.label ||
        filters.category,
    },
    filters.city && { key: "city", label: filters.city },
    filters.when && {
      key: "when",
      label: DATE_RANGES[filters.when] || filters.when,
    },
    filters.price && {
      key: "price",
      label: PRICE_RANGES[filters.price]?.label || filters.price,
    },
  ].filter(Boolean);

  return (
    <div className="ae container">
      <header className="ae__head">
        <h1 className="ae__title">
          All events <span>({results.length})</span>
        </h1>
        <form
          className="ae__search"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="sr-only" htmlFor="ae-q">
            Search events
          </label>
          <input
            id="ae-q"
            type="search"
            placeholder="Search concerts, comedy, sports..."
            value={filters.q}
            onChange={(e) => update("q", e.target.value)}
          />
          <Icon name="search" size={26} />
        </form>
      </header>

      {/* ---------- filter bar ---------- */}
      <div className="ae__filters" role="group" aria-label="Filters">
        <Select
          label="Category"
          name="category"
          value={filters.category}
          onChange={update}
          anyLabel="Category"
          options={CATEGORIES.map((c) => [c.key, c.label])}
        />
        <Select
          label="City"
          name="city"
          value={filters.city}
          onChange={update}
          anyLabel="City"
          options={CITIES.map((c) => [c, c])}
        />
        <Select
          label="Date"
          name="when"
          value={filters.when}
          onChange={update}
          anyLabel="Date"
          options={Object.entries(DATE_RANGES)}
        />
        <Select
          label="Price"
          name="price"
          value={filters.price}
          onChange={update}
          anyLabel="Price"
          options={Object.entries(PRICE_RANGES).map(([k, v]) => [k, v.label])}
        />
        <Select
          label="Sort"
          name="sort"
          value={sort}
          onChange={update}
          options={Object.entries(SORTS).map(([k, v]) => [k, `Sort: ${v}`])}
        />
        <div className="ae__view" role="group" aria-label="View">
          <button
            type="button"
            className={view === "grid" ? "is-on" : ""}
            aria-pressed={view === "grid"}
            aria-label="Grid view"
            onClick={() => setView("grid")}
          >
            <Icon name="grid" fill="currentColor" strokeWidth={0} />
          </button>
          <button
            type="button"
            className={view === "list" ? "is-on" : ""}
            aria-pressed={view === "list"}
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <Icon name="list" strokeWidth={3} />
          </button>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="ae__chips">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              className="ae__chip"
              onClick={() => update(c.key, "")}
              aria-label={`Remove filter ${c.label}`}
            >
              {c.label} <Icon name="x" size={14} strokeWidth={3} />
            </button>
          ))}
          <button type="button" className="ae__clear" onClick={clearAll}>
            Clear all
          </button>
        </div>
      )}

      {/* ---------- results ---------- */}
      <p className="sr-only" role="status" aria-live="polite">
        {results.length} events found
      </p>

      {results.length === 0 ? (
        <div className="ae__empty">
          <p className="ae__empty-big">No tickets here.</p>
          <p>
            Nothing matches those filters. Try removing one, or browse
            everything.
          </p>
          <button type="button" className="btn btn--dark" onClick={clearAll}>
            Clear all filters
          </button>
        </div>
      ) : view === "grid" ? (
        <div className="ae__grid">
          {shown.map((e) => (
            <EventCard key={e.id} event={e} variant="grid" />
          ))}
        </div>
      ) : (
        <div className="ae__list">
          {shown.map((e) => (
            <EventCard key={e.id} event={e} variant="list" />
          ))}
        </div>
      )}

      {visible < results.length && (
        <div className="ae__more">
          <button
            type="button"
            className="btn btn--dark"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Load more <Icon name="down" size={18} />
          </button>
          <p>
            Showing {shown.length} of {results.length}
          </p>
        </div>
      )}

      {results.length > 0 &&
        visible >= results.length &&
        results.length > PAGE_SIZE && (
          <p className="ae__end">
            You’ve reached the end. <Link to="/">Back to home</Link>
          </p>
        )}
    </div>
  );
}
