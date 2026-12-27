import { useEffect, useMemo, useState } from 'react'
import { getMe, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../api/auth'
import { AuthContext } from './AuthContext'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('leavemate_token')))
  useEffect(() => {
    if (!localStorage.getItem('leavemate_token')) return
    getMe().then((result) => setUser(result.user)).catch(() => localStorage.removeItem('leavemate_token')).finally(() => setLoading(false))
  }, [])
  const value = useMemo(() => ({ user, loading,
    async refreshUser() { const result = await getMe(); setUser(result.user); return result.user },
    async login(data) { const result = await loginRequest(data); localStorage.setItem('leavemate_token', result.token); setUser(result.user) },
    async register(data) { const result = await registerRequest(data); localStorage.setItem('leavemate_token', result.token); setUser(result.user) },
    async logout() { try { await logoutRequest() } finally { localStorage.removeItem('leavemate_token'); setUser(null) } },
  }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
