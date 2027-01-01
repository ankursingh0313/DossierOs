"use client";

import { useEffect } from "react";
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
    const { data: githubData, loading: githubLoading, error: githubError } =
        useAppSelector((state) => state.github);

    // Single centralized initial GitHub fetch
    useEffect(() => {
        if (githubData || githubLoading || githubError) return;

        let cancelled = false;
        dispatch(setGitHubLoading());

        fetch("/api/github")
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load profile from GraphQL route");
                return res.json();
            })
            .then((resData: GitHubData) => {
                if (!cancelled) {
                    dispatch(setGitHubData(resData));
                }
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    const msg = err instanceof Error ? err.message : "An unknown error occurred";
                    dispatch(setGitHubError(msg));
                }
            });

        return () => {
            cancelled = true;
        };
    }, [dispatch, githubData, githubLoading, githubError]);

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

    return (
        <main
            {...desktopMenu}
            className="w-screen h-screen overflow-hidden relative text-white select-none flex flex-col justify-between"
        >
            <BootScreen />
            <CustomCursor />
            <Wallpaper />

            {/* Desktop Widgets Layer (registry-driven) */}
            {Object.values(widgets).map((config) => {
                if (!config.isOpen) return null;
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
