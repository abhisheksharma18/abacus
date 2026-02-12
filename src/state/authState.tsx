import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { createClient, type User, type Session } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null

const GUEST_KEY = 'abacus-guest'

export interface AuthUser {
  id: string
  email: string
}

interface AuthState {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  isGuest: boolean
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  continueAsGuest: () => void
}

const AuthContext = createContext<AuthState | null>(null)

function toAuthUser(u: User): AuthUser {
  return { id: u.id, email: u.email ?? '' }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(() => {
    try {
      return localStorage.getItem(GUEST_KEY) === '1'
    } catch {
      return false
    }
  })

  const user: AuthUser | null = session?.user ? toAuthUser(session.user) : null

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      setLoading(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s) {
        try {
          localStorage.removeItem(GUEST_KEY)
        } catch {
          // ignore
        }
        setIsGuest(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Auth not configured' }
    const { error } = await supabase.auth.signUp({ email, password })
    return { error: error?.message ?? null }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Auth not configured' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut()
    setSession(null)
    setIsGuest(false)
    try {
      localStorage.removeItem(GUEST_KEY)
    } catch {
      // ignore
    }
  }, [])

  const continueAsGuest = useCallback(() => {
    setSession(null)
    setIsGuest(true)
    try {
      localStorage.setItem(GUEST_KEY, '1')
    } catch {
      // ignore
    }
  }, [])

  const value: AuthState = {
    user: user ?? null,
    session,
    loading,
    isGuest,
    signUp,
    signIn,
    signOut,
    continueAsGuest,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
