// Display-only maths for the prototype.
// IMPORTANT: when the backend exists, totals, fees and promo codes must be calculated on the SERVER.
export const SERVICE_FEE_RATE = 0.1

export const PROMOS = {
  TAPNEW: { percent: 10, cap: 500 },
}

export function calcTotals(items, promoCode) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const fee = Math.round(subtotal * SERVICE_FEE_RATE)
  const promo = promoCode ? PROMOS[promoCode.trim().toUpperCase()] : null
  const discount = promo ? Math.min(Math.round((subtotal * promo.percent) / 100), promo.cap) : 0
  return { subtotal, fee, discount, total: subtotal + fee - discount }
}
