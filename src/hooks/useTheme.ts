import { useEffect, useState } from 'react'
import { storage, type Theme } from '../game/storage'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => storage.loadTheme() ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a2a1e' : '#14532d')
  }, [theme])
  const toggle = () =>
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      storage.saveTheme(next)
      return next
    })
  return { theme, toggle }
}
