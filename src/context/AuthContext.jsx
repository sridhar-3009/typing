import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(() => localStorage.getItem('tf_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) { setLoading(false); return }
    fetch(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => { if (d.user) setUser(d.user); else clearAuth() })
      .catch(clearAuth)
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line

  function clearAuth() {
    setToken(null); setUser(null); localStorage.removeItem('tf_token')
  }

  const authFetch = useCallback(async (path, opts = {}) => {
    const r = await fetch(`${API}${path}`, {
      ...opts,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(opts.headers || {}) },
    })
    const d = await r.json()
    if (!r.ok) throw new Error(d.error || 'Request failed')
    return d
  }, [token])

  async function register(username, email, password) {
    const d = await fetch(`${API}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    }).then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error); return j }))
    localStorage.setItem('tf_token', d.token)
    setToken(d.token); setUser(d.user)
  }

  async function login(email, password) {
    const d = await fetch(`${API}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then((r) => r.json().then((j) => { if (!r.ok) throw new Error(j.error); return j }))
    localStorage.setItem('tf_token', d.token)
    setToken(d.token); setUser(d.user)
  }

  function logout() { clearAuth() }

  return (
    <AuthContext.Provider value={{ user, token, loading, authFetch, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
