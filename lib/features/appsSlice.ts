import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { APP_REGISTRY, type OSAppItem } from '@/lib/apps/appRegistry'

export type { AppCategory, OSAppItem } from '@/lib/apps/appRegistry'
export type AppIconKey = string

interface AppsState {
  items: Record<string, OSAppItem>
  isAllAppsOpen: boolean
}

const initialState: AppsState = {
  isAllAppsOpen: false,
  items: Object.fromEntries(
    Object.entries(APP_REGISTRY).map(([id, item]) => [id, { ...item }])
  ),
}

export const appsSlice = createSlice({
  name: 'apps',
  initialState,
  reducers: {
    setAllAppsOpen: (state, action: PayloadAction<boolean>) => {
      state.isAllAppsOpen = action.payload
    },
    toggleAllApps: (state) => {
      state.isAllAppsOpen = !state.isAllAppsOpen
    },
    installApp: (state, action: PayloadAction<string>) => {
      const app = state.items[action.payload]
      if (app) app.installed = true
    },
    uninstallApp: (state, action: PayloadAction<string>) => {
      const app = state.items[action.payload]
      if (app && !app.isSystemApp) {
        app.installed = false
      }
    },
    upsertApp: (state, action: PayloadAction<OSAppItem>) => {
      state.items[action.payload.id] = action.payload
    },
  },
})

export const {
  setAllAppsOpen,
  toggleAllApps,
  installApp,
  uninstallApp,
  upsertApp,
} = appsSlice.actions

export default appsSlice.reducer