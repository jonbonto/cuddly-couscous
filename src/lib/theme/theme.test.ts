import { describe, expect, it } from 'vitest'
import {
  applyThemeToRoot,
  getNextTheme,
  getStoredTheme,
  resolveInitialTheme,
  type ThemeMode,
} from './theme'

describe('theme helpers', () => {
  const CASES: Array<{ stored: ThemeMode | null; prefersDark: boolean; expected: ThemeMode }> = [
    { stored: 'dark', prefersDark: false, expected: 'dark' },
    { stored: 'light', prefersDark: true, expected: 'light' },
    { stored: null, prefersDark: true, expected: 'dark' },
    { stored: null, prefersDark: false, expected: 'light' },
  ]

  it('should return next theme when toggling', () => {
    expect(getNextTheme('light')).toBe('dark')
    expect(getNextTheme('dark')).toBe('light')
  })

  it.each(CASES)(
    'should resolve initial theme as $expected when stored=$stored and prefersDark=$prefersDark',
    ({ stored, prefersDark, expected }) => {
      expect(resolveInitialTheme(stored, prefersDark)).toBe(expected)
    }
  )

  it('should read supported values from localStorage and ignore unknown values', () => {
    expect(getStoredTheme('dark')).toBe('dark')
    expect(getStoredTheme('light')).toBe('light')
    expect(getStoredTheme('system')).toBeNull()
    expect(getStoredTheme(undefined)).toBeNull()
  })

  it('should apply dark class on root element when theme is dark', () => {
    const root = {
      classList: {
        add: (className: string) => {
          rootState[className] = true
        },
        remove: (className: string) => {
          rootState[className] = false
        },
      },
    }
    const rootState: Record<string, boolean> = {}

    applyThemeToRoot(root, 'dark')
    expect(rootState.dark).toBe(true)

    applyThemeToRoot(root, 'light')
    expect(rootState.dark).toBe(false)
  })
})
