import type { ComponentType } from 'react'
import { WIDGET_DEFAULTS, type WidgetDefaultMeta } from '@/lib/widgets/widgetDefaults'
import ClockWidget from '@/components/os/widgets/ClockWidget'
import MusicWidget from '@/components/os/widgets/MusicWidget'
import GitWidget from '@/components/os/widgets/GitWidget'
import NotesWidget from '@/components/os/widgets/NotesWidget'
import TodoWidget from './TodoWidget'
import GitHubLanguageRadar from './GitHubLanguageRadar'
import SystemInfo from './SystemInfo'

export interface WidgetRegistryItem extends WidgetDefaultMeta {
  component: ComponentType
}

const WIDGET_COMPONENTS: Record<string, ComponentType> = {
  clock: ClockWidget,
  music: MusicWidget,
  git: GitWidget,
  gitLanguageRadar: GitHubLanguageRadar,
  notes: NotesWidget,
  todo: TodoWidget,
  system: SystemInfo,
}

export const WIDGET_REGISTRY: Record<string, WidgetRegistryItem> = Object.fromEntries(
  Object.entries(WIDGET_DEFAULTS).map(([id, meta]) => [
    id,
    {
      ...meta,
      component: WIDGET_COMPONENTS[id] ?? ClockWidget,
    },
  ])
)

export const WIDGET_LIST: WidgetRegistryItem[] = Object.values(WIDGET_REGISTRY)

export function getWidgetRegistryItem(id: string): WidgetRegistryItem {
  if (Object.prototype.hasOwnProperty.call(WIDGET_REGISTRY, id)) {
    return WIDGET_REGISTRY[id]
  }
  return {
    id,
    name: id.toUpperCase(),
    label: id.toUpperCase(),
    previewTitle: id.toUpperCase(),
    previewSubtitle: 'Module',
    defaultOpen: false,
    defaultPos: { x: 1000, y: 200, xRatio: 0.75, yRatio: 0.3 },
    component: ClockWidget,
    isDraggable: true,
  }
}