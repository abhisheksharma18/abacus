import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { useAuth } from '@/state/authState'
import type { AbacusConfig } from '@/hooks/useAbacus'
import type { ThemeId } from '@/theme/themes'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null

const STORAGE_KEY = 'abacus-progress'

export interface UserProgress {
  themeId: ThemeId
  abacusConfig: AbacusConfig
  soundEnabled: boolean
  lastActivity?: string
}

const defaultProgress: UserProgress = {
  themeId: 'ocean',
  abacusConfig: { rods: 5, upperBeads: 1, lowerBeads: 5 },
  soundEnabled: false,
}

function loadFromStorage(): UserProgress {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const parsed = JSON.parse(s) as Partial<UserProgress>
      return {
        ...defaultProgress,
        ...parsed,
        abacusConfig: { ...defaultProgress.abacusConfig, ...parsed.abacusConfig },
      }
    }
  } catch {
    // ignore
  }
  return defaultProgress
}

function saveToStorage(p: UserProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    // ignore
  }
}

interface ProgressState {
  progress: UserProgress
  setProgress: (update: Partial<UserProgress> | ((prev: UserProgress) => UserProgress)) => void
  persist: () => void
}

const ProgressContext = createContext<ProgressState | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, isGuest } = useAuth()
  const [progress, setProgressState] = useState<UserProgress>(loadFromStorage)

  useEffect(() => {
    setProgressState(loadFromStorage())
  }, [user?.id, isGuest])

  const persist = useCallback(() => {
    saveToStorage(progress)
    if (supabase && user && !isGuest) {
      void supabase
        .from('user_progress')
        .upsert(
          {
            user_id: user.id,
            theme_id: progress.themeId,
            abacus_config: progress.abacusConfig,
            sound_enabled: progress.soundEnabled,
            last_activity: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .then(() => {}, () => {})
    }
  }, [user, isGuest, progress])

  useEffect(() => {
    persist()
  }, [progress.themeId, progress.abacusConfig, progress.soundEnabled])

  const setProgress = useCallback((update: Partial<UserProgress> | ((prev: UserProgress) => UserProgress)) => {
    setProgressState((prev) => {
      const next = typeof update === 'function' ? update(prev) : { ...prev, ...update }
      saveToStorage(next)
      return next
    })
  }, [])

  const value: ProgressState = { progress, setProgress, persist }

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  )
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
