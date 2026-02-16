export type ThemeMode = 'light' | 'dark'

const DARK_CLASS_NAME = 'dark'

/** Reads a persisted theme value and returns a supported mode only. */
export function getStoredTheme(stored: string | null | undefined): ThemeMode | null {
  if (stored === 'dark' || stored === 'light') {
    return stored
  }
  return null
}

/** Resolves startup theme using local preference first, then system preference. */
export function resolveInitialTheme(
  storedTheme: ThemeMode | null,
  prefersDark: boolean
): ThemeMode {
  if (storedTheme) {
    return storedTheme
  }

  return prefersDark ? 'dark' : 'light'
}

/** Returns the opposite theme mode. */
export function getNextTheme(currentTheme: ThemeMode): ThemeMode {
  return currentTheme === 'dark' ? 'light' : 'dark'
}

/** Applies the dark class to the root element according to selected mode. */
export function applyThemeToRoot(
  root: { classList: { add: (className: string) => void; remove: (className: string) => void } },
  theme: ThemeMode
): void {
  if (theme === 'dark') {
    root.classList.add(DARK_CLASS_NAME)
    return
  }

  root.classList.remove(DARK_CLASS_NAME)
}
