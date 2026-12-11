/**
 * Simple line-style social icons (original drawings, no brand logo files needed).
 * Usage: <SocialIcon name="youtube" size={22} />
 */
const ICONS = {
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 9.2v5.6l5-2.8z" fill="currentColor" />
    </>
  ),
  facebook: (
    <path d="M13.5 21v-8h2.7l.5-3.3h-3.2V7.6c0-.9.4-1.6 1.7-1.6h1.6V3.1C16.5 3 15.5 3 14.4 3 11.9 3 10.2 4.5 10.2 7.2v2.5H7.5V13h2.7v8z" fill="currentColor" />
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" />
    </>
  ),
  x: (
    <>
      <path d="M4 4h4.2l11.8 16h-4.2z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4.5 20l6.6-7.2M12.9 11.2 19.5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
}

export default function SocialIcon({ name, size = 22, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...rest}>
      {ICONS[name]}
    </svg>
  )
}
