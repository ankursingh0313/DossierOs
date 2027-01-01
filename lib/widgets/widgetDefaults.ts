export interface WidgetDefaultMeta {
  id: string
  name: string
  label: string
  previewTitle: string
  previewSubtitle: string
  defaultOpen: boolean
  defaultPos: {
    x: number
    y: number
    xRatio: number
    yRatio: number
  }
  isDraggable: boolean
}

export const WIDGET_DEFAULTS: Record<string, WidgetDefaultMeta> = {
  clock: {
    id: 'clock',
    name: 'Digital Clock & Date',
    label: 'Clock & Date',
    previewTitle: 'Live Time & Date',
    previewSubtitle: 'Clock Widget',
    defaultOpen: true,
    defaultPos: { x: 24, y: 20, xRatio: 0.02, yRatio: 0.025 },
    isDraggable: true,
  },
  music: {
    id: 'music',
    name: 'Audio Player',
    label: 'Audio Player',
    previewTitle: 'Audio Player',
    previewSubtitle: 'Desktop Media',
    defaultOpen: true,
    defaultPos: { x: 24, y: 185, xRatio: 0.02, yRatio: 0.28 },
    isDraggable: true,
  },
  todo: {
    id: 'todo',
    name: 'To-Do List',
    label: 'To-Do List',
    previewTitle: 'Task Checklist',
    previewSubtitle: 'To-Do Widget',
    defaultOpen: false,
    defaultPos: { x: 24, y: 515, xRatio: 0.02, yRatio: 0.72 },
    isDraggable: true,
  },
  notes: {
    id: 'notes',
    name: 'Notes',
    label: 'Notes',
    previewTitle: 'Quick Local Notes',
    previewSubtitle: 'Scratchpad',
    defaultOpen: false,
    defaultPos: { x: 390, y: 20, xRatio: 0.34, yRatio: 0.025 },
    isDraggable: true,
  },
  git: {
    id: 'git',
    name: 'GitHub Contributions',
    label: 'GitHub Activity',
    previewTitle: 'Contribution Heatmap',
    previewSubtitle: 'GitHub Widget',
    defaultOpen: true,
    defaultPos: { x: 970, y: 576, xRatio: 0.98, yRatio: 0.98 },
    isDraggable: true,
  },
  gitLanguageRadar: {
    id: 'gitLanguageRadar',
    name: 'GitHub Language Radar',
    label: 'GitHub Language Radar',
    previewTitle: 'GitHub Language Radar',
    previewSubtitle: 'GitHub Widget',
    defaultOpen: false,
    defaultPos: { x: 1120, y: 324, xRatio: 0.98, yRatio: 0.62 },
    isDraggable: true,
  },
  system: {
    id: 'system',
    name: 'System Information',
    label: 'System Information',
    previewTitle: 'System Info',
    previewSubtitle: 'System Widget',
    defaultOpen: true,
    defaultPos: { x: 1150, y: 16, xRatio: 0.98, yRatio: 0.02 },
    isDraggable: false,
  },
}

export const WIDGET_DEFAULT_LIST: WidgetDefaultMeta[] = Object.values(WIDGET_DEFAULTS)
