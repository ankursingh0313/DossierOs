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
    defaultPos: { x: 1000, y: 40, xRatio: 0.75, yRatio: 0.05 },
    isDraggable: true,
  },
  music: {
    id: 'music',
    name: 'Audio Player',
    label: 'Audio Player',
    previewTitle: 'Audio Player',
    previewSubtitle: 'Desktop Media',
    defaultOpen: true,
    defaultPos: { x: 1000, y: 190, xRatio: 0.75, yRatio: 0.25 },
    isDraggable: true,
  },
  git: {
    id: 'git',
    name: 'GitHub Contributions',
    label: 'GitHub Activity',
    previewTitle: 'Contribution Heatmap',
    previewSubtitle: 'GitHub Widget',
    defaultOpen: true,
    defaultPos: { x: 1000, y: 380, xRatio: 0.75, yRatio: 0.5 },
    isDraggable: true,
  },
  gitLanguageRadar: {
    id: 'gitLanguageRadar',
    name: 'GitHub Language Radar',
    label: 'GitHub Language Radar',
    previewTitle: 'GitHub Language Radar',
    previewSubtitle: 'GitHub Widget',
    defaultOpen: true,
    defaultPos: { x: 1000, y: 570, xRatio: 0.5, yRatio: 0.5 },
    isDraggable: true,
  },
  notes: {
    id: 'notes',
    name: 'Notes',
    label: 'Notes',
    previewTitle: 'Quick Local Notes',
    previewSubtitle: 'Scratchpad',
    defaultOpen: false,
    defaultPos: { x: 1000, y: 570, xRatio: 0.75, yRatio: 0.75 },
    isDraggable: true,
  },
  todo: {
    id: 'todo',
    name: 'To-Do List',
    label: 'To-Do List',
    previewTitle: 'Task Checklist',
    previewSubtitle: 'To-Do Widget',
    defaultOpen: true,
    defaultPos: { x: 1000, y: 760, xRatio: 0.75, yRatio: 0.85 },
    isDraggable: true,
  },
  system: {
    id: 'system',
    name: 'System Information',
    label: 'System Information',
    previewTitle: 'System Info',
    previewSubtitle: 'System Widget',
    defaultOpen: true,
    defaultPos: { x: 100, y: 100, xRatio: 0.75, yRatio: 0.85 },
    isDraggable: false,
  },
}

export const WIDGET_DEFAULT_LIST: WidgetDefaultMeta[] = Object.values(WIDGET_DEFAULTS)
