'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useAppSelector } from '@/lib/hooks'
import { COLOR_PACKAGES } from '@/lib/themes/colorPackages'
import { useIsMounted } from '@/lib/hooks/useIsMounted'

const BOOT_SESSION_KEY = 'dossieros_boot_shown_v1'

const BOOT_STEPS = [
  'Initializing DossierOS kernel...',
  'Mounting workspace & widgets...',
  'Loading user preferences...',
  'Starting desktop environment...',
]

export default function BootScreen() {
  const { accent, hydrated } = useAppSelector((state) => state.theme)
  const isMounted = useIsMounted()

  const activeAccent = isMounted && hydrated ? accent : 'blue'
  const theme = COLOR_PACKAGES[activeAccent]

  const [progress, setProgress] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [fadingOut, setFadingOut] = useState(false)
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return sessionStorage.getItem(BOOT_SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const fadeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const finishBoot = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setFadingOut(true)
    if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current)
    fadeTimeoutRef.current = setTimeout(() => {
      setDone(true)
      fadeTimeoutRef.current = null
    }, 350)
  }, [])

  useEffect(() => {
    if (done) return

    try {
      sessionStorage.setItem(BOOT_SESSION_KEY, '1')
    } catch {
      // Ignore storage access errors
    }

    const duration = 1200
    const intervalMs = 30
    const startTime = Date.now()

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setProgress(pct)

      const nextStep = Math.min(
        BOOT_STEPS.length - 1,
        Math.floor((pct / 100) * BOOT_STEPS.length)
      )
      setStepIndex(nextStep)

      if (pct >= 100) {
        finishBoot()
      }
    }, intervalMs)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        finishBoot()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current)
    }
  }, [finishBoot])

  if (!isMounted || done) return null

  return (
    <div
      onClick={finishBoot}
      className={`fixed inset-0 z-[99999] bg-[#07090f] flex flex-col items-center justify-center select-none transition-opacity duration-300 cursor-pointer ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className="w-72 h-72 rounded-full blur-[110px] opacity-25 pointer-events-none absolute transition-colors duration-300"
        style={{ backgroundColor: theme.rgb }}
      />

      <div className="relative flex flex-col items-center gap-6 w-64 sm:w-72">
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-16 h-16 rounded-2xl border border-white/15 bg-white/[0.04] backdrop-blur-xl flex items-center justify-center shadow-2xl transition-shadow duration-300"
            style={{
              boxShadow: `0 0 35px -8px ${theme.rgb}`,
            }}
          >
            <span className="text-2xl font-bold tracking-tighter text-white">
              D<span className="transition-colors duration-300" style={{ color: theme.rgb }}>OS</span>
            </span>
          </div>

          <div className="text-center">
            <h1 className="text-lg font-semibold tracking-wide text-white">
              DossierOS
            </h1>
            <p className="text-[11px] text-white/45 tracking-widest uppercase mt-0.5">
              v1.0 • Web Desktop
            </p>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2">
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-75 ease-out"
              style={{
                width: `${progress}%`,
                backgroundColor: theme.rgb,
                boxShadow: `0 0 12px ${theme.rgb}`,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-white/50 font-mono">
            <span className="truncate">{BOOT_STEPS[stepIndex]}</span>
            <span className="shrink-0 ml-2">{progress}%</span>
          </div>
        </div>

        <span className="text-[10px] text-white/30 tracking-wider uppercase">
          Click or press Esc to skip
        </span>
      </div>
    </div>
  )
}