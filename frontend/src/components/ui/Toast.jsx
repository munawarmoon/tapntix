import './Toast.css'

export default function Toast({ message }) {
  return <div className={`toast ${message ? 'is-on' : ''}`} role="status" aria-live="polite">{message}</div>
}
