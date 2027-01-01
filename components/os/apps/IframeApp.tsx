'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { COLOR_PACKAGES, getSurfacePackage } from '@/lib/themes/colorPackages'
import { useAppSelector } from '@/lib/hooks'
import { FaExternalLinkAlt } from 'react-icons/fa'

interface IframeAppProps {
  src: string
  title?: string
}

function getSafeIframeUrl(rawSrc: string): { url: string | null; isSameOrigin: boolean } {
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://localhost'
    const parsed = new URL(rawSrc, base)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { url: null, isSameOrigin: false }
    }
    const isSameOrigin = typeof window !== 'undefined' && parsed.origin === window.location.origin
    return { url: parsed.toString(), isSameOrigin }
  } catch {
    return { url: null, isSameOrigin: false }
  }
}

export default function IframeApp({ src, title = 'Web App' }: IframeAppProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [timedOut, setTimedOut] = useState(false)
  const { accent, mode, hydrated } = useAppSelector((state) => state.theme)

  const { url: safeUrl, isSameOrigin } = useMemo(() => getSafeIframeUrl(src), [src])

  useEffect(() => {
    setIsLoading(true)
    setTimedOut(false)
    if (!safeUrl) return
    const timer = setTimeout(() => setTimedOut(true), 12000)
    return () => clearTimeout(timer)
  }, [safeUrl])

  const activeAccent = hydrated ? accent : 'blue'
  const activeMode = hydrated ? mode : 'dark'
  const isLight = activeMode === 'light'

  const theme = COLOR_PACKAGES[activeAccent]
  const surface = getSurfacePackage(activeMode)

  if (!safeUrl) {
    return (
      <div className={`w-full h-full flex items-center justify-center p-6 text-xs ${surface.textMuted}`}>
        Blocked unsupported URL scheme.
      </div>
    )
  }

  // Never combine allow-scripts with allow-same-origin for same-origin frames
  const sandboxPolicy = isSameOrigin
    ? 'allow-scripts allow-forms allow-popups'
    : 'allow-scripts allow-same-origin allow-forms allow-popups'

  return (
    <div
      className={`relative w-full h-full flex flex-col overflow-hidden transition-colors duration-200 ${
        isLight ? 'bg-slate-100/80' : 'bg-gray-950/60'
      }`}
    >
      {isLoading && (
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center backdrop-blur-sm z-10 gap-3 p-4 text-center ${
            isLight ? 'bg-white/85' : 'bg-gray-900/80'
          }`}
        >
          <div
            className={`w-7 h-7 border-2 border-t-transparent rounded-full animate-spin ${
              isLight ? 'border-slate-900/20' : 'border-white/20'
            }`}
            style={{ borderTopColor: theme.rgb }}
          />
          <span className={`text-xs font-mono tracking-wider ${surface.textMuted}`}>
            Loading {title}...
          </span>
          {timedOut && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white"
              style={{ backgroundColor: theme.rgb }}
            >
              <span>Open in New Tab</span>
              <FaExternalLinkAlt className="w-2.5 h-2.5" />
            </a>
          )}
        </div>
      )}

      <iframe
        key={safeUrl}
        src={safeUrl}
        title={title}
        referrerPolicy="no-referrer"
        onLoad={() => {
          setIsLoading(false)
          setTimedOut(false)
        }}
        className="w-full h-full border-0 bg-transparent flex-1 select-auto"
        sandbox={sandboxPolicy}
      />
    </div>
  )
}