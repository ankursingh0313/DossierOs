'use client'

import React, { type ComponentType } from 'react'
import dynamic from 'next/dynamic'
import { getAppItem } from '@/lib/apps/appRegistry'
import IframeApp from './IframeApp'

function AppLoadingFallback() {
  return (
    <div className="h-full w-full flex items-center justify-center p-6">
      <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-current animate-spin opacity-70" />
    </div>
  )
}

/**
 * Lazy-loaded desktop app components keyed by app ID from `lib/apps/appRegistry.ts`.
 * Apps that only define `externalUrl` in `APP_REGISTRY` automatically fall back to `IframeApp`.
 */
export const APP_COMPONENTS: Record<string, ComponentType> = {
  widgets: dynamic(() => import('./WidgetsApp'), { loading: AppLoadingFallback }),
  github: dynamic(() => import('./GitHubProfileApp'), { loading: AppLoadingFallback }),
  email: dynamic(() => import('./EmailApp'), { loading: AppLoadingFallback }),
  profile: dynamic(() => import('./ProfileApp'), { loading: AppLoadingFallback }),
  resume: dynamic(() => import('./ResumeViewerApp'), { loading: AppLoadingFallback }),
  appearance: dynamic(() => import('./AppearanceApp'), { loading: AppLoadingFallback }),
  terminal: dynamic(() => import('./TerminalApp'), { loading: AppLoadingFallback }),
  calculator: dynamic(() => import('./CalculatorApp'), { loading: AppLoadingFallback }),
  drives: dynamic(() => import('./FileManagerApp'), { loading: AppLoadingFallback }),
  imagePlus: dynamic(() => import('./ImageToolsApp'), { loading: AppLoadingFallback }),
  apps: dynamic(() => import('./AllAppsView')),
}

export function renderAppContent(appId: string): React.ReactNode {
  const Component = APP_COMPONENTS[appId]
  if (Component) {
    return <Component />
  }

  const meta = getAppItem(appId)
  if (meta?.externalUrl) {
    return <IframeApp src={meta.externalUrl} title={meta.title} />
  }

  return null
}
