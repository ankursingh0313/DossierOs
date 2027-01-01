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

  // Compute safe centered initial position on client mount (desktop only)
  useEffect(() => {
    if (initializedPosRef.current || typeof window === 'undefined') return
    initializedPosRef.current = true
    const idx = initialIndexRef.current
    const x = Math.max(16, (window.innerWidth - defaultWidth) / 2 + idx * 24)
    const y = Math.max(16, (window.innerHeight - defaultHeight) / 2 + idx * 24)
    posRef.current = { x, y }
    unmaximizedPos.current = { x, y }

    if (windowRef.current && window.innerWidth >= 640 && !isMaximized) {
      windowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0px)`
    }
  }, [defaultWidth, defaultHeight, isMaximized])

  // Clean up active drag/resize listeners if unmounted mid-interaction
  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.()
      cleanupListenersRef.current = null
    }
  }, [])

  if (!isOpen || isMinimized) return null

  // 1. Smooth Dragging Handler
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
        const newX = moveEvent.clientX - startX
        const newY = Math.max(0, moveEvent.clientY - startY)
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

  // 2. Smooth rAF-throttled Resize Handler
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
        const newWidth = Math.max(350, startWidth + (moveEvent.clientX - startX))
        const newHeight = Math.max(200, startHeight + (moveEvent.clientY - startY))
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

  // 3. Toggle Maximize / Fullscreen (synced with Redux dockSlice)
  const toggleMaximize = () => {
    dispatch(focusApp(id))
    if (!isMaximized) {
      unmaximizedPos.current = { ...posRef.current }
      unmaximizedSize.current = { ...size }
      dispatch(toggleMaximizeApp(id))
      if (windowRef.current && window.innerWidth >= 640) {
        windowRef.current.style.transform = 'translate3d(0px, 0px, 0px)'
      }
    } else {
      dispatch(toggleMaximizeApp(id))
      posRef.current = { ...unmaximizedPos.current }
      setSize({ ...unmaximizedSize.current })
      if (windowRef.current && window.innerWidth >= 640) {
        windowRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0px)`
      }
    }
  }

  // 4. Touch Dragging Handler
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

  // Keep maximized windows above regular windows while keeping Dock (z-9999) reachable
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
            ? 'fixed inset-0 w-screen h-screen rounded-none top-0 left-0 translate-x-0 bottom-0'
            : 'fixed top-12 left-1/2 -translate-x-1/2 w-[90vw] h-[75vh] sm:absolute sm:top-0 sm:left-0 sm:translate-x-0 sm:w-[var(--desktop-w)] sm:h-[var(--desktop-h)] rounded-2xl'
        }
        ${isFocused ? 'ring-1 ring-[var(--window-ring)]' : 'opacity-95'}
      `}
      style={{
        zIndex: resolvedZIndex,
        '--window-ring': theme.rgb,
        '--desktop-w': `${size.width}px`,
        '--desktop-h': `${size.height}px`,
      } as React.CSSProperties & Record<string, string | number>}
    >
      {/* Window Header */}
      <div
        onMouseDown={handleMouseDownHeader}
        onTouchStart={handleTouchStartHeader}
        className={`h-10 px-4 flex items-center justify-between border-b select-none cursor-grab active:cursor-grabbing touch-none ${surface.windowHeaderBg} ${surface.borderSubtle}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-xs font-semibold tracking-wide truncate ${surface.textPrimary}`}>
            {title}
          </span>
        </div>

        {/* Window Controls (Maximize & Close) */}
        <div
          className="flex items-center gap-2 shrink-0"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              toggleMaximize()
            }}
            className="w-5 h-5 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center transition text-xs text-black font-bold opacity-80 hover:opacity-100 shadow-sm cursor-pointer"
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
            className="w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-400 flex items-center justify-center transition text-xs text-black font-bold opacity-80 hover:opacity-100 shadow-sm cursor-pointer"
            title="Close"
            aria-label={`Close ${title}`}
          >
            <IoMdClose />
          </button>
        </div>
      </div>

      {/* Window Body */}
      <div className={`flex-1 overflow-auto p-0 text-sm ${surface.textPrimary}`}>
        {children}
      </div>

      {/* Resize Handle */}
      {!isMaximized && (
        <div
          onMouseDown={handleMouseDownResize}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50 hidden sm:flex items-end justify-end p-1 opacity-40 hover:opacity-100"
          title="Resize"
          aria-hidden="true"
        >
          <div className={`w-2 h-2 border-r-2 border-b-2 ${surface.border}`} />
        </div>
      )}
    </div>
  )
}