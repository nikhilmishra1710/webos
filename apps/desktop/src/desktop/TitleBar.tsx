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
            <div className="flex justify-between">
                <div
                    className="flex"
                    onPointerDown={drag.onPointerDown}
                    onPointerMove={drag.onPointerMove}
                    onPointerUp={drag.onPointerUp}
                >
                    {window.title}
                </div>
                <div className="flex gap-2">
                    <div
                        onClick={() => {
                            kernel.windowManager.minimize(window.id);
                        }}
                    >
                        -
                    </div>

                    <button
                        type="button"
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
                        onClick={() => {
                            kernel.runtime.closeWindow(window.id);
                        }}
                    >
                        X
                    </button>
                </div>
            </div>
        </div>
    );
}
