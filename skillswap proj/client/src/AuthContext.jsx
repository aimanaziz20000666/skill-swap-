import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from './api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [requests, setRequests] = useState(0) // incoming requests waiting for an answer

  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch((e) => e.status === 401 && setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const refreshRequests = useCallback(async () => {
    try {
      const { swaps } = await api('/swaps')
      setRequests(swaps.filter((s) => s.status === 'pending' && !s.sentByMe).length)
    } catch {
      // The badge is optional; pages show their own errors.
    }
  }, [])

  useEffect(() => {
    if (user?.id) refreshRequests()
  }, [user?.id, refreshRequests])

  const finish = ({ token, user }) => {
    setToken(token)
    setUser(user)
  }
  const value = {
    user, loading, requests, refreshRequests, setUser,
    login: async (body) => finish(await api('/auth/login', { method: 'POST', body })),
    signup: async (body) => finish(await api('/auth/signup', { method: 'POST', body })),
    logout: () => {
      setToken(null)
      setUser(null)
      setRequests(0)
    },
  }
  return <AuthContext value={value}>{children}</AuthContext>
}
