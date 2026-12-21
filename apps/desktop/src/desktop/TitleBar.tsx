import { useKernel } from "../app/providers";
import { useWindowDrag } from "./hooks/useWindowDrag";
import { WindowState, type Window } from "@nebula/kernel";

interface TitleBarProps {
    window: Window;
}

export function TitleBar({ window }: TitleBarProps) {
    const kernel = useKernel();
    const drag = useWindowDrag(window);
    return (
        <div>
            <header className="window-bar" onPointerDown={(e) => drag.onPointerDown(e)} onPointerMove={drag.onPointerMove} onPointerUp={drag.onPointerUp}>
                <div className="window-title">
                    <span className="window-app-icon">
                        {window.icon ? <window.icon size={15} strokeWidth={1.6} /> : <span className="accent-text">&#9632;</span>}
                    </span>
                    <span>{window.title}</span>
                    <span className="window-path">/ application</span>
                </div>
                <div className="window-actions">
                    <button
                        className="desktop-control"
                        aria-label="Minimize"
                        onClick={() => kernel.windowManager.minimize(window.id)}
                    >
                        <span>&#8722;</span>
                    </button>
                    <button
                        className="desktop-control"
                        aria-label={window.state === WindowState.Maximized ? "Restore" : "Maximize"}
                        onClick={() => {
                            if (window.state === WindowState.Maximized) {
                                kernel.windowManager.restore(window.id);
                            } else {
                                kernel.windowManager.maximize(window.id);
                            }
                        }}
                    >
                        {window.state === WindowState.Maximized ? "&#9000;" : "&#9633;"}
                    </button>
                    <button
                        className="desktop-control"
                        aria-label="Close"
                        onClick={() => kernel.runtime.kill(window.processId)}
                    >
                        <span>&#10006;</span>
                    </button>
                </div>
            </header>
        </div>
    );
}
