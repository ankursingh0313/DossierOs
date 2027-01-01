'use client'

import { useState, useEffect } from 'react'
import { useAppSelector } from '@/lib/hooks'
import { COLOR_PACKAGES, getSurfacePackage } from '@/lib/themes/colorPackages'
import type { WallpaperType } from '@/lib/features/themeSlice'
import {
  isSafeWallpaperDataUrl,
  loadAllCustomWallpapers,
} from '@/lib/themes/customWallpaper'
import { useIsMounted } from '@/lib/hooks/useIsMounted'

import GradientWallpaper from './wallpapers/GradientWallpaper'
import GridWallpaper from './wallpapers/GridWallpaper'
import RadarWallpaper from './wallpapers/RadarWallpaper'
import StarsWallpaper from './wallpapers/StarsWallpaper'
import GeometricWallpaper from './wallpapers/GeometricWallpaper'
import TerrainWallpaper from './wallpapers/TerrainWallpaper'
import SquaresWallpaper from './wallpapers/SquaresWallpaper'
import MeshWallpaper from './wallpapers/MeshWallpaper'
import RippleWallpaper from './wallpapers/RippleWallpaper'
import MosaicWallpaper from './wallpapers/MosaicWallpaper'

export default function Wallpaper() {
  const isMounted = useIsMounted()
  const [customImages, setCustomImages] = useState<{
    defaultUrl: string | null
    lightUrl: string | null
  }>({ defaultUrl: null, lightUrl: null })

  useEffect(() => {
    let cancelled = false

    const syncCustomWallpapers = () => {
      loadAllCustomWallpapers().then((next) => {
        if (!cancelled) setCustomImages(next)
      })
    }

    syncCustomWallpapers()
    window.addEventListener('dossieros:custom-wallpaper-updated', syncCustomWallpapers)
    window.addEventListener('storage', syncCustomWallpapers)

    return () => {
      cancelled = true
      window.removeEventListener('dossieros:custom-wallpaper-updated', syncCustomWallpapers)
      window.removeEventListener('storage', syncCustomWallpapers)
    }
  }, [])

  const { accent, mode, wallpaper, hydrated } = useAppSelector((state) => state.theme)

  const activeAccent = isMounted && hydrated ? accent : 'blue'
  const activeMode = isMounted && hydrated ? mode : 'dark'
  const activeWallpaper: WallpaperType = isMounted && hydrated ? wallpaper : 'squares'

  const theme = COLOR_PACKAGES[activeAccent]
  const surface = getSurfacePackage(activeMode)

  if (!isMounted) {
    return (
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{ backgroundColor: surface.rawBg }}
      />
    )
  }

  if (activeWallpaper === 'custom') {
    const resolvedImage =
      activeMode === 'light'
        ? customImages.lightUrl || customImages.defaultUrl
        : customImages.defaultUrl || customImages.lightUrl

    if (isSafeWallpaperDataUrl(resolvedImage)) {
      return (
        <div
          className="absolute inset-0 z-0 pointer-events-none bg-cover bg-center bg-no-repeat transition-all duration-300"
          style={{
            backgroundImage: `url("${resolvedImage}")`,
            backgroundColor: surface.rawBg,
          }}
        />
      )
    }

    return <GradientWallpaper theme={theme} />
  }

  switch (activeWallpaper) {
    case 'gradient':
      return <GradientWallpaper theme={theme} />
    case 'grid':
      return <GridWallpaper theme={theme} />
    case 'radar':
      return <RadarWallpaper theme={theme} />
    case 'stars':
      return <StarsWallpaper theme={theme} />
    case 'geometric':
      return <GeometricWallpaper theme={theme} />
    case 'terrain':
      return <TerrainWallpaper theme={theme} />
    case 'squares':
      return <SquaresWallpaper theme={theme} />
    case 'mesh':
      return <MeshWallpaper theme={theme} />
    case 'ripple':
      return <RippleWallpaper theme={theme} />
    case 'mosaic':
      return <MosaicWallpaper theme={theme} />
    default:
      return <GradientWallpaper theme={theme} />
  }
}