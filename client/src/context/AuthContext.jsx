import { createContext, useEffect, useState } from 'react'
import { apiRequest } from '../api.js'

export const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // when the page loads, check if the user is already logged in
  useEffect(() => {
    const checkUser = async () => {
      try {
        const data = await apiRequest('/auth/me')
        setUser(data.user)
      } catch {
        setUser(null)
      }
      setLoading(false)
    }

    checkUser()
  }, [])

  if (loading) {
    return <p className="loading">Loading...</p>
  }

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>
}
