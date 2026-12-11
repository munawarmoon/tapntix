export const cleanPhone = (v) => String(v).replace(/\D/g, '').replace(/^(880|0)/, '')
export const isName = (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2 && v.trim().length >= 4
export const isPhone = (v) => /^1[3-9]\d{8}$/.test(cleanPhone(v))
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPassword = (v) => v.length >= 6
