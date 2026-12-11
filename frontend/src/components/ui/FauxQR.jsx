import { useMemo } from 'react'

/** Decorative QR-style pattern (NOT a real QR). Real tickets get a signed QR from the backend later. */
export default function FauxQR({ size = 96, seed = 7, className }) {
  const n = 21
  const cells = useMemo(() => {
    let s = seed
    const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const out = []
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inFinder(x, y) && rnd() > 0.5) out.push([x, y])
    return out
  }, [seed])

  const finder = (x, y) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" fill="#0a0a0a" />
      <rect x="1" y="1" width="5" height="5" fill="#efede6" />
      <rect x="2" y="2" width="3" height="3" fill="#0a0a0a" />
    </g>
  )

  return (
    <svg className={className} width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label="Ticket QR code preview">
      <rect width={n} height={n} fill="#efede6" />
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0a0a0a" />)}
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </svg>
  )
}
