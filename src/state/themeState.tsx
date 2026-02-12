import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { themes, type ThemeId } from '@/theme/themes'

const STORAGE_KEY = 'abacus-theme'

interface ThemeState {
  themeId: ThemeId
  setThemeId: (id: ThemeId) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

function loadStoredTheme(): ThemeId {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s && themes.some((t) => t.id === s)) return s as ThemeId
  } catch {
    // ignore
  }
  return 'ocean'
}

function applyTheme(themeId: ThemeId) {
  const theme = themes.find((t) => t.id === themeId)
  if (!theme) return
  const root = document.documentElement
  for (const [key, value] of Object.entries(theme.cssVars)) {
    root.style.setProperty(key, value)
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(loadStoredTheme)

  useEffect(() => {
    applyTheme(themeId)
  }, [themeId])

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id)
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      // ignore
    }
  }, [])

  return (
    <ThemeContext.Provider value={{ themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}

export { themes }
