import './Marquee.css'

/** Endless ticker. `items` is an array of strings. */
export default function Marquee({ items, dot = true, variant = 'dark', speed = 30 }) {
  const row = (key) => (
    <ul className="marquee__row" key={key} aria-hidden={key === 'b' ? 'true' : undefined}>
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  )
  return (
    <div className={`marquee marquee--${variant}`} role="marquee" aria-label={items.join(', ')}>
      {dot && <span className="marquee__live" aria-hidden="true" />}
      <div className="marquee__track" style={{ animationDuration: `${speed}s` }}>
        {row('a')}
        {row('b')}
      </div>
    </div>
  )
}
