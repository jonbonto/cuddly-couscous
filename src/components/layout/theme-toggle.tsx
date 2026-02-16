'use client'

import { useEffect, useMemo, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  applyThemeToRoot,
  getNextTheme,
  getStoredTheme,
  resolveInitialTheme,
  type ThemeMode,
} from '@/lib/theme/theme'

const THEME_STORAGE_KEY = 'sinau-theme'

/** Theme toggle button with persisted preference and system fallback. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode | null>(null)

  useEffect(() => {
    const storedRaw = typeof window !== 'undefined' ? window.localStorage.getItem(THEME_STORAGE_KEY) : null
    const storedTheme = getStoredTheme(storedRaw)
    const prefersDark =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : false

    const initialTheme = resolveInitialTheme(storedTheme, prefersDark)
    applyThemeToRoot(document.documentElement, initialTheme)
    setTheme(initialTheme)
  }, [])

  const nextTheme = useMemo(() => (theme ? getNextTheme(theme) : 'dark'), [theme])

  const handleToggle = () => {
    const currentTheme = theme ?? 'light'
    const updatedTheme = getNextTheme(currentTheme)
    applyThemeToRoot(document.documentElement, updatedTheme)
    window.localStorage.setItem(THEME_STORAGE_KEY, updatedTheme)
    setTheme(updatedTheme)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  )
}
