'use client'

import React, { useRef, useEffect, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@/lib/hooks'
import { moveWidget, focusWidget } from '@/lib/features/widgetsSlice'
import { COLOR_PACKAGES, getSurfacePackage, toRgba } from '@/lib/themes/colorPackages'
import { useIsMounted } from '@/lib/hooks/useIsMounted'

interface DraggableWidgetProps {
  id: string
  children: React.ReactNode
}

export default function DraggableWidget({ id, children }: DraggableWidgetProps) {
  const dispatch = useAppDispatch()
  const isMounted = useIsMounted()
  const { accent, mode, hydrated } = useAppSelector((state) => state.theme)

  const activeAccent = isMounted && hydrated ? accent : 'blue'
  const activeMode = isMounted && hydrated ? mode : 'dark'
  const isLight = activeMode === 'light'

  const theme = COLOR_PACKAGES[activeAccent]
  const surface = getSurfacePackage(activeMode)

  const widgetState = useAppSelector((state) => state.widgets?.widgets?.[id])
  const widgetRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const cleanupDragRef = useRef<(() => void) | null>(null)
  const ratioRef = useRef({ xRatio: 0.75, yRatio: 0.1 })

  useEffect(() => {
    if (!widgetState) return
    ratioRef.current = {
      xRatio: widgetState.xRatio ?? 0.75,
      yRatio: widgetState.yRatio ?? 0.1,
    }
  }, [widgetState?.xRatio, widgetState?.yRatio, widgetState])

  const applyRatioPosition = useCallback(() => {
    if (!widgetRef.current || isDragging.current) return
    const rect = widgetRef.current.getBoundingClientRect()
    const maxX = Math.max(10, window.innerWidth - rect.width - 20)
    const maxY = Math.max(10, window.innerHeight - rect.height - 132)

    const { xRatio, yRatio } = ratioRef.current
    const newX = Math.max(10, Math.round(xRatio * maxX))
    const newY = Math.max(10, Math.round(yRatio * maxY))

    widgetRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0px)`
  }, [])

  useEffect(() => {
    if (!isMounted) return
    applyRatioPosition()
    window.addEventListener('resize', applyRatioPosition)
    return () => {
      window.removeEventListener('resize', applyRatioPosition)
    }
  }, [isMounted, applyRatioPosition, widgetState?.xRatio, widgetState?.yRatio])

  useEffect(() => {
    return () => {
      cleanupDragRef.current?.()
      cleanupDragRef.current = null
    }
  }, [])

  if (!isMounted || !widgetState || !widgetState.isOpen) return null

  const commitFinalPosition = () => {
    if (!widgetRef.current) return
    const finalRect = widgetRef.current.getBoundingClientRect()
    const maxX = Math.max(1, window.innerWidth - finalRect.width - 20)
    const maxY = Math.max(1, window.innerHeight - finalRect.height - 20)

    const finalX = Math.max(10, Math.min(finalRect.left, maxX))
    const finalY = Math.max(10, Math.min(finalRect.top, maxY))
    const xRatio = finalX / maxX
    const yRatio = finalY / maxY
    ratioRef.current = { xRatio, yRatio }

    dispatch(
      moveWidget({
        id,
        x: Math.round(finalX),
        y: Math.round(finalY),
        xRatio,
        yRatio,
      })
    )
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    dispatch(focusWidget(id))
    if (!widgetRef.current) return

    cleanupDragRef.current?.()
    isDragging.current = true
    const rect = widgetRef.current.getBoundingClientRect()
    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }

    let animationFrameId: number | null = null

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!isDragging.current || !widgetRef.current) return
      if (animationFrameId) cancelAnimationFrame(animationFrameId)

      animationFrameId = requestAnimationFrame(() => {
        if (!widgetRef.current) return
        const currentRect = widgetRef.current.getBoundingClientRect()
        const maxX = Math.max(0, window.innerWidth - currentRect.width - 20)
        const maxY = Math.max(0, window.innerHeight - currentRect.height - 20)
        const newX = Math.max(10, Math.min(moveEvent.clientX - dragOffset.current.x, maxX))
        const newY = Math.max(10, Math.min(moveEvent.clientY - dragOffset.current.y, maxY))
        widgetRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0px)`
      })
    }

    const cleanup = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      if (cleanupDragRef.current === cleanup) cleanupDragRef.current = null
      isDragging.current = false
    }

    const handleMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      commitFinalPosition()
      cleanup()
    }

    cleanupDragRef.current = cleanup
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 0 || !widgetRef.current) return
    dispatch(focusWidget(id))

    cleanupDragRef.current?.()
    isDragging.current = true
    const touch = e.touches[0]
    const rect = widgetRef.current.getBoundingClientRect()
    dragOffset.current = {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    }

    let animationFrameId: number | null = null

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (!isDragging.current || !widgetRef.current || moveEvent.touches.length === 0) return
      if (moveEvent.cancelable) moveEvent.preventDefault()
      if (animationFrameId) cancelAnimationFrame(animationFrameId)

      const moveTouch = moveEvent.touches[0]
      animationFrameId = requestAnimationFrame(() => {
        if (!widgetRef.current) return
        const currentRect = widgetRef.current.getBoundingClientRect()
        const maxX = Math.max(0, window.innerWidth - currentRect.width - 20)
        const maxY = Math.max(0, window.innerHeight - currentRect.height - 20)
        const newX = Math.max(10, Math.min(moveTouch.clientX - dragOffset.current.x, maxX))
        const newY = Math.max(10, Math.min(moveTouch.clientY - dragOffset.current.y, maxY))
        widgetRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0px)`
      })
    }

    const cleanup = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchEnd)
      if (cleanupDragRef.current === cleanup) cleanupDragRef.current = null
      isDragging.current = false
    }

    const handleTouchEnd = () => {
      if (!isDragging.current) return
      isDragging.current = false
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      commitFinalPosition()
      cleanup()
    }

    cleanupDragRef.current = cleanup
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('touchcancel', handleTouchEnd)
  }

  return (
    <div
      ref={widgetRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      style={{
        position: 'absolute',
        left: '0px',
        top: '0px',
        zIndex: widgetState.zIndex,
        transform: `translate3d(${widgetState.x || 0}px, ${widgetState.y || 0}px, 0px)`,
        cursor: 'grab',
        '--widget-card-bg': isLight ? 'rgba(255, 255, 255, 0.84)' : 'rgba(255, 255, 255, 0.08)',
        '--widget-card-border': isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.12)',
        '--widget-card-text': isLight ? '#0f172a' : '#ffffff',
        '--widget-shadow-alpha': isLight ? '0.12' : '0.3',
        '--widget-hover-shadow-alpha': isLight ? '0.18' : '0.4',
        '--widget-accent-glow': toRgba(theme.rgb, 0.14),
        '--widget-accent-hover-glow': toRgba(theme.rgb, 0.24),
      } as React.CSSProperties & Record<string, string | number>}
      className={`widget-card select-none active:cursor-grabbing touch-none ${surface.textPrimary}`}
    >
      {children}
    </div>
  )
}