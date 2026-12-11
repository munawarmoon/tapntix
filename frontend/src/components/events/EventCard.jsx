import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import Placeholder from '../ui/Placeholder.jsx'
import { dateParts, formatTaka } from '../../utils/format.js'
import './EventCard.css'

const CATEGORY_LABEL = { concerts: 'Music', comedy: 'Comedy', sports: 'Sports', theatre: 'Theatre', workshops: 'Workshop', festivals: 'Festival' }

/** variant: 'grid' (card) | 'list' (row) */
export default function EventCard({ event, variant = 'grid' }) {
  const [saved, setSaved] = useState(false)
  const { day, month, weekday } = dateParts(event.startsAt)
  const soldOut = event.status === 'sold_out'
  const href = `/events/${event.slug}`

  const heart = (
    <button
      type="button"
      className={`ecard__heart ${saved ? 'is-saved' : ''}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
      onClick={() => setSaved((s) => !s)}
      disabled={soldOut}
    >
      <Icon name="heart" fill={saved ? 'currentColor' : 'none'} />
    </button>
  )

  if (variant === 'list') {
    return (
      <article className={`erow ${soldOut ? 'is-soldout' : ''}`}>
        <div className="erow__date">
          <strong>{day} {month}</strong>
          <span>{weekday}</span>
        </div>
        <div className="erow__thumb"><Placeholder tone={event.tone} src={event.image} alt="" /></div>
        <div className="erow__info">
          <h3><Link to={href} className="erow__link">{event.title}</Link></h3>
          <p>{event.venue}, {event.city}</p>
        </div>
        <span className="erow__tag">{CATEGORY_LABEL[event.category]}</span>
        <span className="erow__price">{formatTaka(event.price)}</span>
        <div className="erow__cta">
          {soldOut ? (
            <span className="erow__sold">Sold out</span>
          ) : (
            <Link to={href} className="erow__btn">Get tickets <Icon name="arrow" size={18} /></Link>
          )}
        </div>
      </article>
    )
  }

  return (
    <article className={`ecard ${soldOut ? 'is-soldout' : ''}`}>
      <div className="ecard__media">
        <Placeholder tone={event.tone} src={event.image} alt="" />
        {soldOut && <span className="ecard__ribbon">Sold out</span>}
        {event.status === 'few_left' && <span className="ecard__flag">Few left</span>}
      </div>
      <div className="ecard__body">
        <p className="ecard__date">{day} {month} • {weekday}</p>
        <h3 className="ecard__title"><Link to={href} className="ecard__link">{event.title}</Link></h3>
        <p className="ecard__venue">{event.venue}, {event.city}</p>
        <div className="ecard__foot">
          <span className="ecard__price">{formatTaka(event.price)}</span>
          {heart}
        </div>
      </div>
    </article>
  )
}
