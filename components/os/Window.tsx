'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/lib/hooks'
import { closeApp, focusApp, toggleMaximizeApp } from '@/lib/features/dockSlice'
import { COLOR_PACKAGES, getSurfacePackage } from '@/lib/themes/colorPackages'
import { VscMultipleWindows, VscWindow } from 'react-icons/vsc'
import { IoMdClose } from 'react-icons/io'

interface WindowProps {
  id: string
  title: string
  children: React.ReactNode
  defaultWidth?: number
  defaultHeight?: number
}

const DESKTOP_DOCK_CLEARANCE = 128

export default function Window({
  id,
  title,
  children,
  defaultWidth = 700,
  defaultHeight = 450,
}: WindowProps) {
  const dispatch = useAppDispatch()
  const { accent, mode, hydrated } = useAppSelector((state) => state.theme)
  const { openApps, minimizedApps, maximizedApps, focusedApp, windowOrder } =
    useAppSelector((state) => state.dock)

  const activeAccent = hydrated ? accent : 'blue'
  const activeMode = hydrated ? mode : 'dark'
  const theme = COLOR_PACKAGES[activeAccent]
  const surface = getSurfacePackage(activeMode)

  const isOpen = openApps.includes(id)
  const isMinimized = minimizedApps.includes(id)
  const isMaximized = maximizedApps.includes(id)
  const isFocused = focusedApp === id
  const zIndex = windowOrder.indexOf(id) + 10

  const [size, setSize] = useState({ width: defaultWidth, height: defaultHeight })
  const [isResizing, setIsResizing] = useState(false)

  const windowRef = useRef<HTMLDivElement>(null)
  const cleanupListenersRef = useRef<(() => void) | null>(null)
  const posRef = useRef({ x: 100, y: 100 })
  const unmaximizedPos = useRef({ x: 100, y: 100 })
  const unmaximizedSize = useRef({ width: defaultWidth, height: defaultHeight })
  const initializedPosRef = useRef(false)
  const wasMaximizedRef = useRef(isMaximized)
  const initialIndexRef = useRef(Math.max(0, windowOrder.indexOf(id)))

  useEffect(() => {
    const node = windowRef.current
    if (!node) return

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    node.addEventListener('contextmenu', handleContextMenu, { capture: true })

    return () => {
      node.removeEventListener('contextmenu', handleContextMenu, { capture: true })
    }
  }, [])

  // Compute safe centered initial position & size on client mount with Dock clearance
  useEffect(() => {
    if (initializedPosRef.current || typeof window === 'undefined') return
    initializedPosRef.current = true
    const idx = initialIndexRef.current

    const maxW = Math.max(360, window.innerWidth - 32)
    const maxH = Math.max(300, window.innerHeight - DESKTOP_DOCK_CLEARANCE - 24)
    const w = Math.min(defaultWidth, maxW)
    const h = Math.min(defaultHeight, maxH)

    const availableH = Math.max(0, window.innerHeight - DESKTOP_DOCK_CLEARANCE - h)
    const x = Math.max(16, Math.min(window.innerWidth - w - 16, (window.innerWidth - w) / 2 + idx * 20))
    const y = Math.max(16, Math.min(availableH, availableH / 2 + idx * 18))

    setSize({ width: w, height: h })
    unmaximizedSize.current = { width: w, height: h }
    posRef.current = { x, y }
    unmaximizedPos.current = { x, y }

    if (windowRef.current && window.innerWidth >= 640 && !isMaximized) {
      windowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0px)`
    }
  }, [defaultWidth, defaultHeight, isMaximized])

  // Sync DOM transform whenever maximize state changes (fixes drag + external sudo maximize offset bug!)
  useEffect(() => {
    if (!windowRef.current) return
    if (isMaximized) {
      if (!wasMaximizedRef.current) {
        unmaximizedPos.current = { ...posRef.current }
        unmaximizedSize.current = { ...size }
      }
      windowRef.current.style.transform = 'translate3d(0px, 0px, 0px)'
    } else if (typeof window !== 'undefined' && window.innerWidth >= 640) {
      posRef.current = { ...unmaximizedPos.current }
      windowRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0px)`
    } else {
      windowRef.current.style.transform = ''
    }
    wasMaximizedRef.current = isMaximized
  }, [isMaximized, size])

  // Keep mobile windows cleanly centered when resizing viewport across the 640px breakpoint
  useEffect(() => {
    const handleViewportResize = () => {
      if (!windowRef.current || isMaximized) return
      if (window.innerWidth < 640) {
        windowRef.current.style.transform = ''
      } else {
        const x = Math.max(16, Math.min(posRef.current.x, window.innerWidth - 160))
        const y = Math.max(0, Math.min(posRef.current.y, window.innerHeight - 100))
        posRef.current = { x, y }
        windowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0px)`
      }
    }
    window.addEventListener('resize', handleViewportResize)
    return () => window.removeEventListener('resize', handleViewportResize)
  }, [isMaximized])

  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.()
      cleanupListenersRef.current = null
    }
  }, [])

  if (!isOpen || isMinimized) return null

  const handleMouseDownHeader = (e: React.MouseEvent) => {
    dispatch(focusApp(id))
    if (isMaximized || window.innerWidth < 640) return

    cleanupListenersRef.current?.()

    const startX = e.clientX - posRef.current.x
    const startY = e.clientY - posRef.current.y
    let animationFrameId: number | null = null

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)

      animationFrameId = requestAnimationFrame(() => {
        const maxX = Math.max(0, window.innerWidth - 120)
        const maxY = Math.max(0, window.innerHeight - 80)
        const newX = Math.max(-size.width + 120, Math.min(moveEvent.clientX - startX, maxX))
        const newY = Math.max(0, Math.min(moveEvent.clientY - startY, maxY))
        posRef.current = { x: newX, y: newY }

        if (windowRef.current) {
          windowRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0px)`
        }
      })
    }

    const cleanup = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', cleanup)
      if (cleanupListenersRef.current === cleanup) {
        cleanupListenersRef.current = null
      }
    }

    cleanupListenersRef.current = cleanup
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', cleanup)
  }

  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.stopPropagation()
    dispatch(focusApp(id))
    if (isMaximized || window.innerWidth < 640) return

    cleanupListenersRef.current?.()
    setIsResizing(true)

    const startWidth = size.width
    const startHeight = size.height
    const startX = e.clientX
    const startY = e.clientY
    let animationFrameId: number | null = null

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)

      animationFrameId = requestAnimationFrame(() => {
        const newWidth = Math.max(350, Math.min(window.innerWidth - 16, startWidth + (moveEvent.clientX - startX)))
        const newHeight = Math.max(240, Math.min(window.innerHeight - 16, startHeight + (moveEvent.clientY - startY)))
        setSize({ width: newWidth, height: newHeight })
        unmaximizedSize.current = { width: newWidth, height: newHeight }
      })
    }

    const cleanup = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      setIsResizing(false)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', cleanup)
      if (cleanupListenersRef.current === cleanup) {
        cleanupListenersRef.current = null
      }
    }

    cleanupListenersRef.current = cleanup
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', cleanup)
  }

  const toggleMaximize = () => {
    dispatch(focusApp(id))
    dispatch(toggleMaximizeApp(id))
  }

  const handleTouchStartHeader = (e: React.TouchEvent) => {
    if (e.touches.length === 0) return
    dispatch(focusApp(id))
    if (isMaximized || window.innerWidth < 640) return

    cleanupListenersRef.current?.()

    const touch = e.touches[0]
    const startX = touch.clientX - posRef.current.x
    const startY = touch.clientY - posRef.current.y
    let animationFrameId: number | null = null

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length === 0) return
      if (animationFrameId) cancelAnimationFrame(animationFrameId)

      const moveTouch = moveEvent.touches[0]
      animationFrameId = requestAnimationFrame(() => {
        const newX = moveTouch.clientX - startX
        const newY = Math.max(0, moveTouch.clientY - startY)
        posRef.current = { x: newX, y: newY }

        if (windowRef.current) {
          windowRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0px)`
        }
      })
    }

    const cleanup = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', cleanup)
      window.removeEventListener('touchcancel', cleanup)
      if (cleanupListenersRef.current === cleanup) {
        cleanupListenersRef.current = null
      }
    }

    cleanupListenersRef.current = cleanup
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', cleanup)
    window.addEventListener('touchcancel', cleanup)
  }

  const resolvedZIndex = isMaximized
    ? isFocused
      ? 9990
      : 9900
    : isFocused
    ? 999
    : zIndex

  return (
    <div
      ref={windowRef}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => dispatch(focusApp(id))}
      className={`flex flex-col overflow-hidden shadow-2xl border backdrop-blur-2xl ${
        isResizing ? 'transition-none' : 'transition-[width,height,background-color,border-color] duration-150'
      } ${surface.border} ${surface.windowBg} ${surface.textPrimary}
        ${
          isMaximized
            ? 'fixed inset-0 w-screen h-[100dvh] rounded-none top-0 left-0 translate-x-0 bottom-0'
            : 'fixed top-3 left-2 right-2 bottom-[5.25rem] sm:bottom-auto sm:right-auto sm:top-0 sm:left-0 sm:w-[var(--desktop-w)] sm:h-[var(--desktop-h)] rounded-2xl'
        }
        ${isFocused ? 'ring-1 ring-[var(--window-ring)]' : 'opacity-95'}
      `}
      style={{
        zIndex: resolvedZIndex,
        ...(isMaximized ? { transform: 'translate3d(0px, 0px, 0px)' } : {}),
        '--window-ring': theme.rgb,
        '--desktop-w': `${size.width}px`,
        '--desktop-h': `${size.height}px`,
      } as React.CSSProperties & Record<string, string | number>}
    >
      {/* Window Header */}
      <div
        onMouseDown={handleMouseDownHeader}
        onTouchStart={handleTouchStartHeader}
        onDoubleClick={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 640) {
            toggleMaximize()
          }
        }}
        className={`h-12 sm:h-10 px-3 sm:px-4 flex items-center justify-between border-b select-none cursor-grab active:cursor-grabbing touch-none shrink-0 ${surface.windowHeaderBg} ${surface.borderSubtle}`}
      >
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <span className={`text-xs sm:text-xs font-semibold tracking-wide truncate ${surface.textPrimary}`}>
            {title}
          </span>
        </div>

        {/* Window Controls — larger touch targets on mobile */}
        <div
          className="flex items-center gap-2.5 sm:gap-2 shrink-0"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleMaximize()
            }}
            className="w-8 h-8 sm:w-5 sm:h-5 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition text-sm sm:text-xs text-black font-bold opacity-85 hover:opacity-100 shadow-sm cursor-pointer"
            title={isMaximized ? 'Restore' : 'Maximize'}
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
          >
            {isMaximized ? <VscMultipleWindows /> : <VscWindow />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              dispatch(closeApp(id))
            }}
            className="w-8 h-8 sm:w-5 sm:h-5 rounded-full bg-rose-500 hover:bg-rose-400 flex items-center justify-center transition text-sm sm:text-xs text-black font-bold opacity-85 hover:opacity-100 shadow-sm cursor-pointer"
            title="Close"
            aria-label={`Close ${title}`}
          >
            <IoMdClose />
          </button>
        </div>
      </div>

      {/* Window Body */}
      <div className={`flex-1 min-h-0 overflow-auto p-0 text-sm ${surface.textPrimary}`}>
        {children}
      </div>

      {/* Resize Handle */}
      {!isMaximized && (
        <div
          onMouseDown={handleMouseDownResize}
          className="absolute bottom-0 right-0 w-5 h-5 cursor-se-resize z-50 hidden sm:flex items-end justify-end p-1 opacity-40 hover:opacity-100"
          title="Resize"
          aria-hidden="true"
        >
          <div className={`w-2 h-2 border-r-2 border-b-2 ${surface.border}`} />
        </div>
      )}
    </div>
  )
}