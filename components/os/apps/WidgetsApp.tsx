'use client'

import React from 'react'
import { useAppDispatch, useAppSelector } from '@/lib/hooks'
import { toggleWidget, focusWidget, moveWidget } from '@/lib/features/widgetsSlice'
import { COLOR_PACKAGES, getSurfacePackage, toRgba } from '@/lib/themes/colorPackages'
import { FaLayerGroup, FaUndo, FaPowerOff } from 'react-icons/fa'
import {
  getWidgetRegistryItem,
  WIDGET_LIST,
  WidgetRegistryItem,
} from '../widgets/widgetRegistry'

export default function WidgetsApp() {
  const dispatch = useAppDispatch()
  const { widgets } = useAppSelector((state) => state.widgets)
  const { data: githubData } = useAppSelector((state) => state.github)
  const { accent, mode, hydrated } = useAppSelector((state) => state.theme)

  const activeAccent = hydrated ? accent : 'blue'
  const activeMode = hydrated ? mode : 'dark'
  const isLight = activeMode === 'light'

  const theme = COLOR_PACKAGES[activeAccent]
  const surface = getSurfacePackage(activeMode)

  const allWidgetIds = Array.from(
    new Set([...WIDGET_LIST.map((item) => item.id), ...Object.keys(widgets)])
  )

  const entries = allWidgetIds.map((id) => {
    const meta = getWidgetRegistryItem(id)
    const cfg = widgets[id] ?? {
      isOpen: meta.defaultOpen,
      x: meta.defaultPos.x,
      y: meta.defaultPos.y,
      xRatio: meta.defaultPos.xRatio,
      yRatio: meta.defaultPos.yRatio,
      zIndex: 10,
    }
    return [id, cfg] as const
  })

  const activeCount = entries.filter(([, cfg]) => cfg.isOpen).length

  const setAllWidgets = (targetOpen: boolean) => {
    entries.forEach(([id, cfg]) => {
      if (cfg.isOpen !== targetOpen) {
        dispatch(toggleWidget(id))
      }
    })
  }

  const handleResetPosition = (id: string, meta: WidgetRegistryItem) => {
    dispatch(
      moveWidget({
        id,
        x: meta.defaultPos.x,
        y: meta.defaultPos.y,
        xRatio: meta.defaultPos.xRatio,
        yRatio: meta.defaultPos.yRatio,
      })
    )
  }

  const previewBoxClass = isLight
    ? 'bg-slate-100/90 border-slate-200/90'
    : 'bg-black/35 border-white/[0.06]'

  const controlBtnClass = `${surface.subtleBg} ${surface.cardHoverBg} border ${surface.borderSubtle} ${surface.textSecondary}`

  const renderUniformPreview = (id: string, meta: WidgetRegistryItem) => {
    if (id === 'music') {
      return (
        <div
          className={`w-full h-full px-3 py-2.5 rounded-lg border flex items-center gap-2.5 ${previewBoxClass}`}
        >
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
            style={{ backgroundColor: theme.rgb }}
          >
            ▶
          </span>
          <div className="flex flex-col min-w-0">
            <span className={`text-xs font-medium truncate ${surface.textPrimary}`}>
              {meta.previewTitle}
            </span>
            <span className={`text-[10px] truncate ${surface.textMuted}`}>
              {meta.previewSubtitle}
            </span>
          </div>
        </div>
      )
    }

    if (id === 'git') {
      const total = githubData?.contributionCalendar?.totalContributions
      return (
        <div
          className={`w-full h-full px-3 py-2.5 rounded-lg border flex flex-col justify-center ${previewBoxClass}`}
        >
          <span className={`text-[10px] uppercase tracking-wider ${surface.textMuted}`}>
            {meta.previewSubtitle}
          </span>
          <span className={`text-xs font-mono mt-0.5 truncate ${surface.textPrimary}`}>
            {typeof total === 'number'
              ? `${total.toLocaleString()} contributions`
              : meta.previewTitle}
          </span>
        </div>
      )
    }

    return (
      <div
        className={`w-full h-full px-3 py-2.5 rounded-lg border flex flex-col justify-center ${previewBoxClass}`}
      >
        <span className={`text-[10px] uppercase tracking-wider ${surface.textMuted}`}>
          {meta.previewSubtitle}
        </span>
        <span className={`text-sm font-mono font-semibold mt-0.5 leading-snug line-clamp-2 ${surface.textPrimary}`}>
          {meta.previewTitle}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`relative h-full overflow-y-auto overflow-x-hidden select-none transition-colors duration-200 ${surface.appBg} ${surface.textSecondary}`}
    >
      <div className="relative max-w-6xl mx-auto px-4 py-5 sm:px-7 sm:py-6 flex flex-col gap-5">
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 ${surface.borderSubtle}`}
        >
          <div>
            <h2 className={`text-lg sm:text-xl font-semibold tracking-tight mt-1 ${surface.textPrimary}`}>
              Desktop Widgets
            </h2>
            <p className={`text-xs mt-0.5 ${surface.textMuted}`}>
              {activeCount} of {entries.length} floating widgets visible on your desktop.
            </p>
          </div>

          {entries.length > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAllWidgets(true)}
                disabled={activeCount === entries.length}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition disabled:opacity-40 cursor-pointer ${controlBtnClass}`}
              >
                Show All
              </button>
              <button
                type="button"
                onClick={() => setAllWidgets(false)}
                disabled={activeCount === 0}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition disabled:opacity-40 cursor-pointer ${controlBtnClass}`}
              >
                Hide All
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-row flex-wrap items-center justify-center gap-3 pb-2">
          {entries.map(([id, config]) => {
            const meta = getWidgetRegistryItem(id)

            return (
              <div
                key={id}
                className="w-[225px] h-[155px] rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-colors shrink-0"
                style={
                  config.isOpen
                    ? {
                        backgroundColor: toRgba(theme.rgb, isLight ? 0.12 : 0.08),
                        borderColor: toRgba(theme.rgb, 0.45),
                      }
                    : {
                        backgroundColor: isLight
                          ? '#ffffff'
                          : 'rgba(255, 255, 255, 0.025)',
                        borderColor: isLight
                          ? 'rgba(15, 23, 42, 0.12)'
                          : 'rgba(255, 255, 255, 0.07)',
                      }
                }
              >
                <button
                  type="button"
                  onClick={() => dispatch(toggleWidget(id))}
                  className="flex-1 min-h-0 w-full text-left cursor-pointer"
                  aria-label={`${config.isOpen ? 'Hide' : 'Show'} ${meta.name}`}
                >
                  {renderUniformPreview(id, meta)}
                </button>

                <div
                  className={`flex items-center justify-between gap-1.5 pt-2 border-t shrink-0 ${surface.borderSubtle}`}
                >
                  <div className="flex items-center gap-1.5">
                    {meta.isDraggable && (
                      <>
                        <button
                          type="button"
                          disabled={!config.isOpen}
                          onClick={() => dispatch(focusWidget(id))}
                          title="Bring widget to front"
                          aria-label={`Bring ${meta.name} to front`}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition disabled:opacity-35 disabled:pointer-events-none cursor-pointer ${controlBtnClass}`}
                        >
                          <FaLayerGroup className="w-2.5 h-2.5" style={{ color: theme.rgb }} />
                          <span>Front</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResetPosition(id, meta)}
                          title="Reset widget position"
                          aria-label={`Reset ${meta.name} position`}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition cursor-pointer ${controlBtnClass}`}
                        >
                          <FaUndo className="w-2.5 h-2.5 opacity-75" />
                          <span>Reset</span>
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(toggleWidget(id))}
                    title={config.isOpen ? 'Hide widget' : 'Show widget'}
                    aria-label={config.isOpen ? `Hide ${meta.name}` : `Show ${meta.name}`}
                    aria-pressed={config.isOpen}
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-lg transition cursor-pointer ${controlBtnClass}`}
                  >
                    <FaPowerOff className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}