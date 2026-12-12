export type Theme = 'light' | 'dark'

const ANON_KEY = 'cc_theme_anon'

export const themeKeyFor = (userId?: string | null) => (userId ? `cc_theme_${userId}` : ANON_KEY)

export const readTheme = (userId?: string | null): Theme => {
  const stored = localStorage.getItem(themeKeyFor(userId))
  return stored === 'dark' ? 'dark' : 'light'
}

export const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}

export const setThemeFor = (userId: string | null | undefined, theme: Theme) => {
  localStorage.setItem(themeKeyFor(userId), theme)
  applyTheme(theme)
}

export const initTheme = () => {
  // Default to light for new users/visitors; restore anon visitor preference if present.
  applyTheme(readTheme(null))
}

import { useEffect, useState } from 'react'

export const useThemeValue = () => {
  const [t, setT] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))
  useEffect(() => {
    const el = document.documentElement
    const obs = new MutationObserver(() => setT(el.dataset.theme === 'dark' ? 'dark' : 'light'))
    obs.observe(el, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])
  return t
}

export const cssVar = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}
