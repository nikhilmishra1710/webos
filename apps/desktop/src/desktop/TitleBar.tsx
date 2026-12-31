import { useKernel } from "../app/providers/useKernel";
import { useWindows } from "./hooks";
import { WindowState, type Window } from "@nebula/kernel";
import { ArrowDownToLine, ArrowLeft, Maximize2, X, Minus, Square } from "lucide-react";
import { downloadResume } from "@/lib/resume";
import { closeWindow } from "@/lib/closeWindow";

interface TitleBarProps {
    window: Window;
    onWindowContextMenu: (e: React.MouseEvent, windowId: string) => void;
}

export function TitleBar({ window, onWindowContextMenu }: TitleBarProps) {
    const kernel = useKernel();
    const windows = useWindows();
    const Icon = window.icon as
        | React.ComponentType<{ size?: number; strokeWidth?: number }>
        | undefined;
    const isMaximized = window.state === WindowState.Maximized;
    const nextWindow = windows
        .filter(
            (w) => w.id !== window.id && w.state !== WindowState.Minimized,
        )
        .sort((a, b) => b.zIndex - a.zIndex)[0];
    const backLabel = nextWindow
        ? `Back to ${nextWindow.title}`
        : "Back to desktop";
    const path =
        window.applicationId === "welcome" ? "/ welcome.txt" : "/ application";

    const toggleMaximize = () => {
        if (isMaximized) {
            kernel.windowManager.restore(window.id);
        } else {
            kernel.windowManager.maximize(window.id);
        }
    };

    return (
        <header
            className="window-bar"
            onContextMenu={(e) => onWindowContextMenu(e, window.id)}
            onDoubleClick={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                toggleMaximize();
            }}
        >
            <button
                className="mobile-back mobile-back-leading"
                aria-label={backLabel}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => kernel.windowManager.minimize(window.id)}
            >
                <ArrowLeft size={16} />
            </button>
            <div className="window-title">
                <span className="window-app-icon">
                    {Icon ? (
                        <Icon size={15} strokeWidth={1.6} />
                    ) : (
                        <span className="accent-text">◻</span>
                    )}
                </span>
                <span>{window.title}</span>
                <span className="window-path">{path}</span>
            </div>
            <div className="window-actions">
                <button
                    className="mobile-back"
                    aria-label="Download resume"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={downloadResume}
                >
                    <ArrowDownToLine size={16} />
                </button>
                <button
                    className="desktop-control"
                    aria-label={`Minimize ${window.title}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => kernel.windowManager.minimize(window.id)}
                >
                    <Minus size={14} />
                </button>
                <button
                    className="desktop-control"
                    aria-label={
                        isMaximized
                            ? `Restore ${window.title}`
                            : `Maximize ${window.title}`
                    }
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={toggleMaximize}
                >
                    {isMaximized ? <Maximize2 size={14} /> : <Square size={14} />}
                </button>
                <button
                    aria-label={`Close ${window.title}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() =>
                        closeWindow(kernel, window.id, window.processId)
                    }
                >
                    <X size={14} />
                </button>
            </div>
        </header>
    );
}
