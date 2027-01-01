import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WIDGET_DEFAULTS, WIDGET_DEFAULT_LIST } from '@/lib/widgets/widgetDefaults';

export interface WidgetConfig {
  id: string;
  x: number;
  y: number;
  xRatio?: number;
  yRatio?: number;
  isOpen: boolean;
  zIndex: number;
}

export interface WidgetsState {
  widgets: Record<string, WidgetConfig>;
  highestZIndex: number;
}

export const WIDGETS_STORAGE_KEY = 'os_widgets_state';

export function buildDefaultWidgets(): Record<string, WidgetConfig> {
  const result: Record<string, WidgetConfig> = {};
  WIDGET_DEFAULT_LIST.forEach((meta, idx) => {
    result[meta.id] = {
      id: meta.id,
      x: meta.defaultPos.x,
      y: meta.defaultPos.y,
      xRatio: meta.defaultPos.xRatio,
      yRatio: meta.defaultPos.yRatio,
      isOpen: meta.defaultOpen,
      zIndex: idx + 1,
    };
  });
  return result;
}

// Re-indexes zIndex to 1..N with `bringToFrontId` placed at the top (N)
function applyStackOrder(
  widgets: Record<string, WidgetConfig>,
  bringToFrontId?: string
): number {
  const orderedIds = Object.values(widgets)
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((w) => w.id);

  if (bringToFrontId && widgets[bringToFrontId]) {
    const filtered = orderedIds.filter((id) => id !== bringToFrontId);
    filtered.push(bringToFrontId);
    filtered.forEach((id, idx) => {
      widgets[id].zIndex = idx + 1;
    });
    return filtered.length;
  }

  orderedIds.forEach((id, idx) => {
    widgets[id].zIndex = idx + 1;
  });

  return orderedIds.length;
}

function sanitizeWidgetsMap(raw: unknown): Record<string, WidgetConfig> {
  const merged = buildDefaultWidgets();
  if (!raw || typeof raw !== 'object') return merged;

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const candidate = value as Partial<WidgetConfig>;
    const fallback = WIDGET_DEFAULTS[key];
    if (!fallback && typeof candidate.id !== 'string') continue;

    merged[key] = {
      id: key,
      x: Number.isFinite(candidate.x) ? Number(candidate.x) : fallback?.defaultPos.x ?? 100,
      y: Number.isFinite(candidate.y) ? Number(candidate.y) : fallback?.defaultPos.y ?? 100,
      xRatio: Number.isFinite(candidate.xRatio)
        ? Math.max(0, Math.min(1, Number(candidate.xRatio)))
        : fallback?.defaultPos.xRatio ?? 0.75,
      yRatio: Number.isFinite(candidate.yRatio)
        ? Math.max(0, Math.min(1, Number(candidate.yRatio)))
        : fallback?.defaultPos.yRatio ?? 0.3,
      isOpen: typeof candidate.isOpen === 'boolean' ? candidate.isOpen : fallback?.defaultOpen ?? false,
      zIndex: Number.isFinite(candidate.zIndex) ? Number(candidate.zIndex) : 1,
    };
  }

  return merged;
}

export function loadWidgetsState(): WidgetsState | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(WIDGETS_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object' || !parsed.widgets) return null;
    const widgets = sanitizeWidgetsMap(parsed.widgets);
    const highestZIndex = applyStackOrder(widgets);
    return { widgets, highestZIndex };
  } catch {
    return null;
  }
}

// Keep SSR and initial client render identical to prevent hydration mismatches.
// Persisted state is loaded by ThemeHydrator after mount.
const initialWidgets = buildDefaultWidgets();
const initialState: WidgetsState = {
  widgets: initialWidgets,
  highestZIndex: Object.keys(initialWidgets).length,
};

export const widgetsSlice = createSlice({
  name: 'widgets',
  initialState,
  reducers: {
    hydrateWidgets: (_state, action: PayloadAction<Partial<WidgetsState>>) => {
      const nextWidgets = sanitizeWidgetsMap(action.payload?.widgets);
      const count = applyStackOrder(nextWidgets);
      return {
        widgets: nextWidgets,
        highestZIndex: count,
      };
    },
    moveWidget: (
      state,
      action: PayloadAction<{ id: string; x: number; y: number; xRatio: number; yRatio: number }>
    ) => {
      const { id, x, y, xRatio, yRatio } = action.payload;
      if (state.widgets[id]) {
        state.widgets[id].x = x;
        state.widgets[id].y = y;
        state.widgets[id].xRatio = xRatio;
        state.widgets[id].yRatio = yRatio;
      }
    },
    focusWidget: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.widgets[id]) {
        state.highestZIndex = applyStackOrder(state.widgets, id);
      }
    },
    toggleWidget: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.widgets[id]) {
        state.widgets[id].isOpen = !state.widgets[id].isOpen;
        state.highestZIndex = state.widgets[id].isOpen
          ? applyStackOrder(state.widgets, id)
          : applyStackOrder(state.widgets);
      } else {
        const meta = WIDGET_DEFAULTS[id];
        const count = Object.keys(state.widgets).length;
        state.widgets[id] = {
          id,
          x: meta?.defaultPos.x ?? 1000,
          y: meta?.defaultPos.y ?? 200 + count * 60,
          xRatio: meta?.defaultPos.xRatio ?? 0.75,
          yRatio: meta?.defaultPos.yRatio ?? Math.min(0.9, 0.3 + count * 0.15),
          isOpen: true,
          zIndex: count + 1,
        };
        state.highestZIndex = applyStackOrder(state.widgets, id);
      }
    },
  },
});

export const { hydrateWidgets, moveWidget, focusWidget, toggleWidget } = widgetsSlice.actions;
export default widgetsSlice.reducer;