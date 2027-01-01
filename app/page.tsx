"use client";

import { useEffect, useRef } from "react";
import { useContextMenu } from "@/lib/hooks/useContextMenu";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { toggleMode } from "@/lib/features/themeSlice";
import {
    setGitHubLoading,
    setGitHubData,
    setGitHubError,
    type GitHubData,
} from "@/lib/features/githubSlice";
import { openApp } from "@/lib/features/dockSlice";
import { getAppItem } from "@/lib/apps/appRegistry";
import { renderAppContent } from "@/components/os/apps/appComponentRegistry";
import { getWidgetRegistryItem } from "@/components/os/widgets/widgetRegistry";
import Wallpaper from "@/components/os/Wallpaper";
import Dock from "@/components/os/Dock";
import DraggableWidget from "@/components/os/DraggableWidget";
import Window from "@/components/os/Window";
import BootScreen from "@/components/os/BootScreen";
import CustomCursor from "@/components/os/CustomCursor";

export default function Home() {
    const dispatch = useAppDispatch();
    const { openApps } = useAppSelector((state) => state.dock);
    const { widgets } = useAppSelector((state) => state.widgets);
    const githubData = useAppSelector((state) => state.github.data);
    const hasStartedFetchRef = useRef(false);

    // Single centralized initial GitHub fetch (ref guard prevents self-cancellation on loading state change)
    useEffect(() => {
        if (githubData || hasStartedFetchRef.current) return;
        hasStartedFetchRef.current = true;

        let cancelled = false;
        dispatch(setGitHubLoading());

        fetch("/api/github")
            .then(async (res) => {
                if (!res.ok) {
                    const body = await res.json().catch(() => null);
                    throw new Error(
                        body?.error || `GitHub API returned HTTP ${res.status}`
                    );
                }
                return res.json();
            })
            .then((resData: GitHubData) => {
                if (!cancelled) {
                    dispatch(setGitHubData(resData));
                }
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    const msg =
                        err instanceof Error
                            ? err.message
                            : "GitHub data unavailable";
                    dispatch(setGitHubError(msg));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [dispatch, githubData]);

    const desktopMenu = useContextMenu([
        {
            id: "toggle-mode",
            label: "Toggle Dark/Light Mode",
            onClick: () => dispatch(toggleMode()),
        },
        {
            id: "appearance",
            label: "Appearance",
            dividerAbove: true,
            onClick: () => dispatch(openApp("appearance")),
        },
        {
            id: "widgets",
            label: "Widgets",
            onClick: () => dispatch(openApp("widgets")),
        },
    ]);

    const openWidgets = Object.values(widgets).filter((config) => config.isOpen);

    return (
        <main
            {...desktopMenu}
            className="w-screen h-screen h-[100dvh] overflow-hidden relative text-white select-none flex flex-col justify-between"
        >
            <BootScreen />
            <CustomCursor />
            <Wallpaper />

            {/* Mobile Widgets Layer: clean vertically stacked scrollable feed above Dock */}
            <div className="sm:hidden relative z-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pt-4 pb-24 flex flex-col items-center gap-3.5">
                {openWidgets.map((config) => {
                    const meta = getWidgetRegistryItem(config.id);
                    const WidgetComponent = meta.component;

                    return (
                        <div
                            key={`mobile-${config.id}`}
                            className="w-full max-w-[360px] flex justify-center shrink-0"
                        >
                            {meta.isDraggable ? (
                                <div className="widget-card w-fit max-w-full overflow-hidden">
                                    <WidgetComponent />
                                </div>
                            ) : (
                                <WidgetComponent />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Desktop Widgets Layer: free draggable positioning */}
            <div className="hidden sm:block">
                {openWidgets.map((config) => {
                    const meta = getWidgetRegistryItem(config.id);
                    const WidgetComponent = meta.component;

                    if (!meta.isDraggable) {
                        return <WidgetComponent key={config.id} />;
                    }

                    return (
                        <DraggableWidget key={config.id} id={config.id}>
                            <WidgetComponent />
                        </DraggableWidget>
                    );
                })}
            </div>

            {/* Dynamic Windows Layer (registry-driven & lazy-loaded) */}
            {openApps.map((appId) => {
                const app = getAppItem(appId);
                if (!app) return null;

                const content = renderAppContent(appId);
                if (!content) return null;

                if (app.isOverlay) {
                    return <div key={appId}>{content}</div>;
                }

                return (
                    <Window
                        key={appId}
                        id={appId}
                        title={app.windowTitle}
                        defaultWidth={app.defaultWidth}
                        defaultHeight={app.defaultHeight}
                    >
                        {content}
                    </Window>
                );
            })}

            <Dock />
        </main>
    );
}
