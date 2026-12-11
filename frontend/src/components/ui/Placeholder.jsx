import './Placeholder.css'

/**
 * Stand-in for event photos.
 * Pass `src` and it renders a greyscale <img>, otherwise a styled block.
 */
export default function Placeholder({ tone = 'dark', src, alt = '', className = '' }) {
  if (src) {
    return <img className={`ph-img ${className}`} src={src} alt={alt} loading="lazy" />
  }
  return <div className={`ph ph--${tone} ${className}`} aria-hidden="true" />
}
