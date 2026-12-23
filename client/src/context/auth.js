import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// { user, setUser }: user is null when nobody is logged in.
export const useAuth = () => useContext(AuthContext)
