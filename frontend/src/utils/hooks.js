import { useCallback, useEffect, useRef, useState } from 'react'

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Smoothly counts a number towards `target`. Respects reduced-motion. */
export function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    if (reduced()) { setVal(target); from.current = target; return }
    const start = from.current
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = Math.round(start + (target - start) * eased)
      setVal(v); from.current = v
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}

/** Milliseconds left until `until` (a timestamp). Ticks twice a second. */
export function useRemaining(until) {
  const calc = () => Math.max(0, until - Date.now())
  const [ms, setMs] = useState(calc)
  useEffect(() => {
    const t = setInterval(() => setMs(calc()), 500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until])
  return ms
}

/** Current time, refreshed every `every` ms. */
export function useNow(every = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(t)
  }, [every])
  return now
}

/** Tiny toast helper: const [msg, show] = useToast(); <Toast message={msg} /> */
export function useToast(ms = 2600) {
  const [msg, setMsg] = useState('')
  const timer = useRef()
  const show = useCallback((m) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), ms)
  }, [ms])
  useEffect(() => () => clearTimeout(timer.current), [])
  return [msg, show]
}
