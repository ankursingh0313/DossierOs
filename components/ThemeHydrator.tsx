'use client'

import { useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '@/lib/hooks'
import {
  hydrateTheme,
  loadThemeState,
  THEME_STORAGE_KEY,
} from '@/lib/features/themeSlice'
import {
  hydrateWidgets,
  loadWidgetsState,
  WIDGETS_STORAGE_KEY,
} from '@/lib/features/widgetsSlice'
import { COLOR_PACKAGES, getSurfacePackage } from '@/lib/themes/colorPackages'

export default function ThemeHydrator() {
  const dispatch = useAppDispatch()
  const { accent, mode, wallpaper, hydrated } = useAppSelector((state) => state.theme)
  const widgetsState = useAppSelector((state) => state.widgets)
  const widgetsHydratedRef = useRef(false)

  // 1. Hydrate theme & widgets once on mount
  useEffect(() => {
    const savedTheme = loadThemeState()
    dispatch(hydrateTheme(savedTheme ?? {}))

    const savedWidgets = loadWidgetsState()
    if (savedWidgets) {
      dispatch(hydrateWidgets(savedWidgets))
    }
    widgetsHydratedRef.current = true
  }, [dispatch])

  // 2. Persist theme changes safely outside Redux reducers
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({ accent, mode, wallpaper })
      )
    } catch {
      // Ignore quota/storage access errors in restricted browsing modes
    }
  }, [accent, mode, wallpaper, hydrated])

  // 3. Persist widget layout changes safely outside Redux reducers
  useEffect(() => {
    if (!widgetsHydratedRef.current) return
    try {
      localStorage.setItem(WIDGETS_STORAGE_KEY, JSON.stringify(widgetsState))
    } catch {
      // Ignore quota/storage access errors in restricted browsing modes
    }
  }, [widgetsState])

  // 4. Apply global light/dark surface & accent variables to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return

    const activeAccent = hydrated ? accent : 'blue'
    const activeMode = hydrated ? mode : 'dark'
    const colorPkg = COLOR_PACKAGES[activeAccent]
    const surfacePkg = getSurfacePackage(activeMode)

    const root = document.documentElement
    root.dataset.themeMode = surfacePkg.mode
    root.classList.toggle('dark', surfacePkg.mode === 'dark')

    root.style.setProperty('--os-bg', surfacePkg.rawBg)
    root.style.setProperty('--os-surface', surfacePkg.rawSurface)
    root.style.setProperty('--os-text', surfacePkg.rawText)
    root.style.setProperty('--os-border', surfacePkg.rawBorder)
    root.style.setProperty('--os-accent', colorPkg.rgb)
    root.style.setProperty('--os-accent-glow', colorPkg.rawGlow)
  }, [accent, mode, hydrated])

  return null
}