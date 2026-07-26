import { useState } from "react";
import { Taskbar } from "./Taskbar";
import { StartMenu } from "./StartMenu";
import { WindowHost } from "./WindowHost";
import { useWindows } from "./hooks";
import { WindowState } from "@nebula/kernel";

export function DesktopShell() {
    const [startOpen, setStartOpen] = useState(false);

    const windows = useWindows();

    return (
        <main className="relative h-screen w-screen overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-black text-white">
            {/* Wallpaper */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,#3b82f6,transparent_40%)]" />

            <>
                {windows.map((window) => {
                    console.log("Window state:", window.state);
                    if (window.state !== WindowState.Minimized)
                        return <WindowHost key={window.id} window={window} />;
                })}
            </>
            {/* Desktop Area */}
            <div className="absolute inset-0 p-6">
                {/* Icons will go here later */}
            </div>

            {/* Start Menu */}
            {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}

            {/* Taskbar */}
            <Taskbar
                startOpen={startOpen}
                onToggleStart={() => setStartOpen((v) => !v)}
            />
        </main>
    );
}
