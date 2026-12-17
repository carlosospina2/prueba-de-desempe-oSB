import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('hf_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const signIn = useCallback((authResponse) => {
    const { token, email, role } = authResponse
    localStorage.setItem('hf_token', token)
    const userObj = { email, role }
    localStorage.setItem('hf_user', JSON.stringify(userObj))
    setUser(userObj)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem('hf_token')
    localStorage.removeItem('hf_user')
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ADMIN'

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
