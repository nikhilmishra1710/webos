import { useKernel } from "../app/providers";
import { WindowState, type Window } from "@nebula/kernel";

interface TitleBarProps {
    window: Window;
    onWindowContextMenu: (e: React.PointerEvent, windowId: string) => void;
}

export function TitleBar({ window, onWindowContextMenu }: TitleBarProps) {
    const kernel = useKernel();
    const Icon = window.icon as React.ComponentType<{ size?: number; strokeWidth?: number }> | undefined
    return (
        <div>
            <header className="window-bar"
                onContextMenu={(e) => onWindowContextMenu(e, window.id)}
            >
                <div className="window-title">
                    <span className="window-app-icon">
                        {Icon ? <Icon size={15} strokeWidth={1.6} /> : <span className="accent-text">◻</span>}
                    </span>
                    <span>{window.title}</span>
                    <span className="window-path">/ application</span>
                </div>
                <div className="window-actions">
                    <button
                        className="desktop-control"
                        aria-label="Minimize"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => kernel.windowManager.minimize(window.id)}
                    >
                        <span>−</span>
                    </button>
                    <button
                        className="desktop-control"
                        aria-label={window.state === WindowState.Maximized ? "Restore" : "Maximize"}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                            if (window.state === WindowState.Maximized) {
                                kernel.windowManager.restore(window.id);
                            } else {
                                kernel.windowManager.maximize(window.id);
                            }
                        }}
                    >
                        {window.state === WindowState.Maximized ? "❐" : "□"}
                    </button>
                    <button
                        className="desktop-control"
                        aria-label="Close"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => kernel.runtime.kill(window.processId)}
                    >
                        <span>✕</span>
                    </button>
                </div>
            </header>
        </div>
    );
}
