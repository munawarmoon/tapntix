import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { cleanPhone, isEmail } from '../utils/validate.js'

/**
 * DEMO AUTH (front-end only). Everything here is replaced by real API calls later:
 *   POST /api/auth/login, /register, /logout, GET /api/auth/me   (httpOnly cookie / JWT)
 * Never keep passwords in the browser in the real app. Passwords are hashed on the server.
 */
const SESSION = 'tapntix:session'
const ACCOUNTS = 'tapntix:accounts'

const BUILT_IN = [
  { id: 'u-1', name: 'Rafiul Hasan', email: 'rafiul@email.com', phone: '1712345678', password: 'password123', role: 'user' },
  { id: 'a-1', name: 'Admin', email: 'admin@tapntix.com', phone: '', password: 'admin123', role: 'admin' },
]

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage blocked */ } }
const publicUser = ({ password, ...rest }) => rest // eslint-disable-line no-unused-vars

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read(SESSION, null))

  const accounts = () => [...BUILT_IN, ...read(ACCOUNTS, [])]
  const find = (identifier) => {
    const id = identifier.trim().toLowerCase()
    const phone = cleanPhone(identifier)
    return accounts().find((a) => a.email.toLowerCase() === id || (a.phone && isEmail(id) === false && a.phone === phone))
  }

  const login = useCallback((identifier, password, { adminOnly = false } = {}) => {
    const acc = find(identifier)
    // same message for "no such account" and "wrong password" on purpose
    if (!acc || acc.password !== password || (adminOnly && acc.role !== 'admin')) {
      return { ok: false, error: 'Wrong login details. Please check and try again.' }
    }
    const u = publicUser(acc)
    setUser(u); write(SESSION, u)
    return { ok: true, user: u }
  }, [])

  const register = useCallback(({ name, phone, email, password }) => {
    if (find(email) || find(phone)) return { ok: false, error: 'An account with this phone or email already exists.' }
    const acc = { id: `u-${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), phone: cleanPhone(phone), password, role: 'user' }
    write(ACCOUNTS, [...read(ACCOUNTS, []), acc])
    const u = publicUser(acc)
    setUser(u); write(SESSION, u)
    return { ok: true, user: u }
  }, [])

  const logout = useCallback(() => { setUser(null); write(SESSION, null) }, [])

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
