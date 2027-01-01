"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setAllAppsOpen, type OSAppItem } from "@/lib/features/appsSlice";
import { openApp, closeApp } from "@/lib/features/dockSlice";
import { COLOR_PACKAGES, getSurfacePackage, toRgba } from "@/lib/themes/colorPackages";
import { FaSearch, FaTimes } from "react-icons/fa";
import Image from "next/image";

export default function AllAppsView() {
    const dispatch = useAppDispatch();
    const { items, isAllAppsOpen } = useAppSelector((state) => state.apps);
    const { openApps } = useAppSelector((state) => state.dock);
    const { accent, mode, hydrated } = useAppSelector((state) => state.theme);

    const activeMode = hydrated ? mode : "dark";
    const isLight = activeMode === "light";
    const theme = COLOR_PACKAGES[hydrated ? accent : "blue"];
    const surface = getSurfacePackage(activeMode);

    const isVisible = isAllAppsOpen || openApps.includes("apps");
    const [query, setQuery] = useState("");

    const handleClose = useCallback(() => {
        dispatch(setAllAppsOpen(false));
        dispatch(closeApp("apps"));
    }, [dispatch]);

    useEffect(() => {
        if (!isVisible) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                handleClose();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isVisible, handleClose]);

    const installedApps = useMemo(() => {
        const list = Object.values(items).filter(
            (app) => app.installed && app.showInLauncher !== false
        );
        const trimmed = query.trim().toLowerCase();
        if (!trimmed) return list;
        return list.filter(
            (app) =>
                app.title.toLowerCase().includes(trimmed) ||
                app.description.toLowerCase().includes(trimmed) ||
                app.category.toLowerCase().includes(trimmed)
        );
    }, [items, query]);

    if (!isVisible) return null;

    const handleLaunchApp = (app: OSAppItem) => {
        dispatch(openApp(app.id));
        handleClose();
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="All Applications"
            onClick={handleClose}
            className={`fixed inset-0 z-[950] backdrop-blur-2xl flex flex-col p-6 sm:p-10 select-none ${
                isLight ? "bg-slate-100/75" : "bg-slate-950/60"
            }`}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-5xl mx-auto flex flex-col gap-6 flex-1 overflow-hidden"
            >
                {/* Top Bar: Title + Search + Close */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className={`text-xl sm:text-2xl font-semibold tracking-tight ${surface.textPrimary}`}>
                            All Apps
                        </h2>
                        <p className={`text-xs ${surface.textMuted}`}>
                            {installedApps.length} installed{" "}
                            {installedApps.length === 1 ? "app" : "apps"}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative flex-1 sm:w-64">
                            <FaSearch className={`w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${surface.textMuted}`} />
                            <input
                                type="text"
                                aria-label="Search applications"
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search apps..."
                                className={`w-full pl-9 pr-3 py-3 sm:py-2 rounded-xl text-sm sm:text-sm outline-none transition border ${surface.inputBg} ${surface.borderSubtle} ${surface.textPrimary}`}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            title="Close (Esc)"
                            aria-label="Close All Apps"
                            className={`w-11 h-11 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition cursor-pointer shrink-0 ${surface.subtleBg} ${surface.borderSubtle} ${surface.textPrimary} ${surface.cardHoverBg}`}
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Installed Apps Grid */}
                <div className="flex-1 overflow-y-auto pr-1 pb-24 sm:pb-6">
                    {installedApps.length === 0 ? (
                        <div className={`h-64 flex flex-col items-center justify-center text-sm gap-2 ${surface.textMuted}`}>
                            <span>
                                No installed apps match &ldquo;{query}&rdquo;
                            </span>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pb-4">
                            {installedApps.map((app) => (
                                <button
                                    key={app.id}
                                    type="button"
                                    onClick={() => handleLaunchApp(app)}
                                    className={`group p-3.5 sm:p-4 rounded-2xl border transition flex sm:flex-col items-center sm:items-start text-left gap-3 cursor-pointer ${
                                        isLight
                                            ? "bg-white/80 hover:bg-white border-slate-200/80 shadow-sm"
                                            : "bg-white/[0.06] hover:bg-white/[0.13] border-white/[0.08]"
                                    }`}
                                >
                                    <div
                                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform duration-150 group-hover:scale-105 shrink-0"
                                        style={{
                                            background: `linear-gradient(135deg, ${toRgba(theme.rgb, 0.55)}, rgba(15, 23, 42, 0.85))`,
                                        }}
                                    >
                                        <Image
                                            className="select-none object-contain w-9 h-9 sm:w-10 sm:h-10"
                                            src={app.icon}
                                            alt={app.title}
                                            width={40}
                                            height={40}
                                        />
                                    </div>

                                    <div className="flex flex-col gap-1 min-w-0 flex-1 w-full">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`text-sm font-semibold truncate ${surface.textPrimary}`}>
                                                {app.title}
                                            </span>
                                            <span
                                                className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                                                    isLight
                                                        ? "bg-slate-200/80 text-slate-600"
                                                        : "bg-white/10 text-white/65"
                                                }`}
                                            >
                                                {app.category}
                                            </span>
                                        </div>
                                        <p className={`text-xs line-clamp-2 leading-relaxed ${surface.textMuted}`}>
                                            {app.description}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
