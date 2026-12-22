import { useKernel } from "../app/providers";
import { WindowState, type Window } from "@nebula/kernel";
import { ArrowDownToLine, ArrowLeft } from "lucide-react";
import { downloadResume } from "@/lib/resume";
import { closeWindow } from "@/lib/closeWindow";

interface TitleBarProps {
    window: Window;
    onWindowContextMenu: (e: React.MouseEvent, windowId: string) => void;
}

export function TitleBar({ window, onWindowContextMenu }: TitleBarProps) {
    const kernel = useKernel();
    const Icon = window.icon as
        | React.ComponentType<{ size?: number; strokeWidth?: number }>
        | undefined;
    const isMaximized = window.state === WindowState.Maximized;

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
                aria-label="Back to desktop"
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
                <span className="window-path">/ application</span>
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
                    <span>−</span>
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
                    {isMaximized ? "❐" : "□"}
                </button>
                <button
                    className="desktop-control"
                    aria-label={`Close ${window.title}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() =>
                        closeWindow(kernel, window.id, window.processId)
                    }
                >
                    <span>✕</span>
                </button>
            </div>
        </header>
    );
}
