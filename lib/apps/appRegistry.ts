export type AppCategory = 'System' | 'Developer' | 'Web' | 'Personal' | 'Utility'

export interface OSAppItem {
  id: string
  title: string
  windowTitle: string
  dockName: string
  description: string
  category: AppCategory
  icon: string
  iconKey: string
  installed: boolean
  isSystemApp?: boolean
  isOverlay?: boolean
  showInLauncher?: boolean
  pinnedToDock?: boolean
  defaultWidth: number
  defaultHeight: number
  routeOrView: string
  externalUrl?: string
}

/**
 * Single source of truth for DossierOS applications.
 *
 * To add a new app:
 * 1. Create the component under `components/os/apps/YourApp.tsx`
 * 2. Add one entry below in `APP_REGISTRY`
 * 3. Register its lazy loader in `components/os/apps/appComponentRegistry.tsx`
 *    (optional if `externalUrl` is set — it renders via `IframeApp` automatically)
 *
 * Dock, All Apps launcher, Terminal (`open`, `sudo open/close/maximize`),
 * Redux `appsSlice`, and desktop window mounting all pick it up automatically.
 */
export const APP_REGISTRY: Record<string, OSAppItem> = {
  github: {
    id: 'github',
    title: 'GitHub Explorer',
    windowTitle: 'GitHub Explorer',
    dockName: 'GitHub',
    description: 'Profile stats, contribution heatmap, and repositories.',
    category: 'Developer',
    icon: '/icons/socials/gitIcon-1.png',
    iconKey: 'github',
    installed: true,
    pinnedToDock: true,
    defaultWidth: 750,
    defaultHeight: 500,
    routeOrView: 'github',
  },
  available: {
    id: 'available',
    title: 'Available',
    windowTitle: 'Available',
    dockName: 'Available',
    description: 'Ephemeral text and peer-to-peer file sharing app.',
    category: 'Web',
    icon: '/icons/available/Available.png',
    iconKey: 'available',
    installed: true,
    pinnedToDock: true,
    defaultWidth: 650,
    defaultHeight: 450,
    routeOrView: 'available',
    externalUrl: 'https://available-six.vercel.app/',
  },
  profile: {
    id: 'profile',
    title: 'User Profile',
    windowTitle: 'User Profile',
    dockName: 'Profile',
    description: 'Developer identity, bio, and portfolio overview.',
    category: 'Personal',
    icon: '/icons/profile/Profile.png',
    iconKey: 'profile',
    installed: true,
    pinnedToDock: true,
    defaultWidth: 900,
    defaultHeight: 400,
    routeOrView: 'profile',
  },
  email: {
    id: 'email',
    title: 'Email Client',
    windowTitle: 'Email Client',
    dockName: 'Email',
    description: 'Send a direct message via the contact composer.',
    category: 'Personal',
    icon: '/icons/email/emailIcon-2.png',
    iconKey: 'email',
    installed: true,
    pinnedToDock: true,
    defaultWidth: 600,
    defaultHeight: 500,
    routeOrView: 'email',
  },
  resume: {
    id: 'resume',
    title: 'Resume Viewer',
    windowTitle: 'Resume — Ankur Singh',
    dockName: 'Resume',
    description: 'Interactive PDF resume viewer with PDF and DOCX downloads.',
    category: 'Personal',
    icon: '/icons/resume.png',
    iconKey: 'resume',
    installed: true,
    defaultWidth: 780,
    defaultHeight: 560,
    routeOrView: 'resume',
  },
  appearance: {
    id: 'appearance',
    title: 'Appearance',
    windowTitle: 'System Settings — Appearance',
    dockName: 'Appearance',
    description: 'Customize accent colors, themes, and desktop wallpapers.',
    category: 'System',
    icon: '/icons/themesIcon.png',
    iconKey: 'appearance',
    installed: true,
    isSystemApp: true,
    defaultWidth: 600,
    defaultHeight: 450,
    routeOrView: 'appearance',
  },
  widgets: {
    id: 'widgets',
    title: 'Widgets Manager',
    windowTitle: 'System Settings — Widgets',
    dockName: 'Widgets',
    description: 'Toggle and manage floating desktop widgets.',
    category: 'System',
    icon: '/icons/widgetsIcon.png',
    iconKey: 'widgets',
    installed: true,
    isSystemApp: true,
    defaultWidth: 550,
    defaultHeight: 420,
    routeOrView: 'widgets',
  },
  terminal: {
    id: 'terminal',
    title: 'Terminal',
    windowTitle: 'Terminal — ankur@dossieros',
    dockName: 'Terminal',
    description: 'Command-line interface for system administration.',
    category: 'Developer',
    icon: '/icons/terminalIcon.png',
    iconKey: 'terminal',
    installed: true,
    isSystemApp: true,
    defaultWidth: 740,
    defaultHeight: 460,
    routeOrView: 'terminal',
  },
  calculator: {
    id: 'calculator',
    title: 'Calculator',
    windowTitle: 'Calculator',
    dockName: 'Calculator',
    description: 'Standard arithmetic and calculation history.',
    category: 'Utility',
    icon: '/icons/calculator-4.png',
    iconKey: 'calculator',
    installed: true,
    defaultWidth: 390,
    defaultHeight: 540,
    routeOrView: 'calculator',
  },
  drives: {
    id: 'drives',
    title: 'Disk',
    windowTitle: 'Disk',
    dockName: 'Disk',
    description: 'File explorer for admin and user storage spaces.',
    category: 'System',
    icon: '/icons/disk.png',
    iconKey: 'drives',
    installed: true,
    defaultWidth: 800,
    defaultHeight: 600,
    routeOrView: 'drives',
  },
  imagePlus: {
    id: 'imagePlus',
    title: 'Image+',
    windowTitle: 'Image+',
    dockName: 'Image+',
    description: 'Client-side image crop, resize, rotate, and compress tool.',
    category: 'Utility',
    icon: '/icons/image-plus.png',
    iconKey: 'imagePlus',
    installed: true,
    defaultWidth: 800,
    defaultHeight: 600,
    routeOrView: 'imagePlus',
  },
  apps: {
    id: 'apps',
    title: 'All Apps',
    windowTitle: 'All Apps',
    dockName: 'Apps',
    description: 'Browse and launch installed DossierOS applications.',
    category: 'System',
    icon: '/icons/apps/apps-2.png',
    iconKey: 'apps',
    installed: true,
    isSystemApp: true,
    isOverlay: true,
    showInLauncher: false,
    pinnedToDock: true,
    defaultWidth: 800,
    defaultHeight: 600,
    routeOrView: 'apps',
  },
}

export const APP_LIST: OSAppItem[] = Object.values(APP_REGISTRY)

export const LAUNCHER_APPS: OSAppItem[] = APP_LIST.filter(
  (app) => app.showInLauncher !== false
)

export const DEFAULT_DOCK_APP_IDS: string[] = [
  'email',
  'github',
  'available',
  'profile',
  'apps',
]

export const VALID_APP_IDS: string[] = APP_LIST.map((app) => app.id)

const APP_ID_LOOKUP = new Map<string, string>(
  APP_LIST.map((app) => [app.id.toLowerCase(), app.id])
)

export function resolveAppId(input?: string | null): string | null {
  if (!input) return null
  return APP_ID_LOOKUP.get(input.trim().toLowerCase()) ?? null
}

export function getAppItem(id: string): OSAppItem | undefined {
  return Object.prototype.hasOwnProperty.call(APP_REGISTRY, id)
    ? APP_REGISTRY[id]
    : undefined
}
