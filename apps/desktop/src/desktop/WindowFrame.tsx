import type { Window } from "@nebula/kernel/src/window/Window";
import { WindowState } from "@nebula/kernel";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useKernel } from "../app/providers/useKernel";
import { TitleBar } from "./TitleBar";

interface WindowFrameProps {
    children: ReactNode;
    window: Window;
    onWindowContextMenu: (e: React.MouseEvent, windowId: string) => void;
}

function WindowFrame({ children, window, onWindowContextMenu }: WindowFrameProps) {
    const kernel = useKernel();
    const prevState = useRef(window.state);
    const [isRestoring, setIsRestoring] = useState(false);

    useEffect(() => {
        const wasMinimized = prevState.current === WindowState.Minimized;
        const isNowMinimized = window.state === WindowState.Minimized;
        if (wasMinimized && !isNowMinimized) {
            setIsRestoring(true);
            const t = globalThis.setTimeout(() => setIsRestoring(false), 200);
            return () => globalThis.clearTimeout(t);
        }
        prevState.current = window.state;
    }, [window.state]);

    const startDrag = (event: React.MouseEvent, mode: string) => {
        if (
            event.button !== 0 ||
            window.state === WindowState.Maximized ||
            (event.target as HTMLElement).closest("button")
        )
            return;
        event.preventDefault();
        event.stopPropagation();
        kernel.windowManager.focus(window.id);

        const sx = event.clientX;
        const sy = event.clientY;
        const initial = {
            x: window.x,
            y: window.y,
            width: window.width,
            height: window.height,
        };

        const move = (e: PointerEvent) => {
            const dx = e.clientX - sx;
            const dy = e.clientY - sy;
            const maxH = globalThis.innerHeight - 64;

            if (mode === "move") {
                kernel.windowManager.move(window.id, {
                    x: Math.max(
                        0,
                        Math.min(
                            globalThis.innerWidth - initial.width,
                            initial.x + dx
                        ),
                    ),
                    y: Math.max(
                        0,
                        Math.min(maxH - initial.height, initial.y + dy),
                    ),
                });
                return;
            }

            let { x, y, width, height } = initial;
            if (mode.includes("e"))
                width = Math.max(
                    380,
                    Math.min(globalThis.innerWidth - x, initial.width + dx),
                );
            if (mode.includes("s"))
                height = Math.max(
                    260,
                    Math.min(maxH - y, initial.height + dy),
                );
            if (mode.includes("w")) {
                const nx = Math.max(
                    0,
                    Math.min(
                        initial.x + initial.width - 380,
                        initial.x + dx,
                    ),
                );
                width = initial.width + initial.x - nx;
                x = nx;
            }
            if (mode.includes("n")) {
                const ny = Math.max(
                    0,
                    Math.min(
                        initial.y + initial.height - 260,
                        initial.y + dy,
                    ),
                );
                height = initial.height + initial.y - ny;
                y = ny;
            }
            kernel.windowManager.move(window.id, { x, y, width, height });
        };

        const up = (e: PointerEvent) => {
            globalThis.removeEventListener("pointermove", move);
            globalThis.removeEventListener("pointerup", up);

            if (mode === "move") {
                const dx = e.clientX - sx;
                const dy = e.clientY - sy;
                const finalX = initial.x + dx;
                const finalY = initial.y + dy;
                const finalWidth = initial.width;

                // Aero-snap based on computed final window position
                if (finalY < 12) {
                    kernel.windowManager.maximize(window.id);
                } else if (finalX < 12) {
                    kernel.windowManager.move(window.id, {
                        x: 0,
                        y: 0,
                        width: Math.floor(globalThis.innerWidth / 2),
                        height: globalThis.innerHeight - 64,
                    });
                } else if (
                    finalX > globalThis.innerWidth - 12 - finalWidth
                ) {
                    kernel.windowManager.move(window.id, {
                        x: Math.floor(globalThis.innerWidth / 2),
                        y: 0,
                        width: Math.floor(globalThis.innerWidth / 2),
                        height: globalThis.innerHeight - 64,
                    });
                }
            }
        };

        globalThis.addEventListener("pointermove", move);
        globalThis.addEventListener("pointerup", up);
    };

    const isMinimized = window.state === WindowState.Minimized;
    const isMaximized = window.state === WindowState.Maximized;
    const isActive = window.focused && !isMinimized;

    return (
        <div
            aria-label={`${window.title} window`}
            aria-hidden={isMinimized || undefined}
            inert={isMinimized || undefined}
            className={[
                "os-window",
                isMinimized ? "is-minimized" : "",
                isMaximized ? "is-maximized" : "",
                isActive ? "is-active" : "",
                isRestoring ? "is-restoring" : "",
            ]
                .filter(Boolean)
                .join(" ")}
            style={{
                position: "absolute",
                left: window.x,
                top: window.y,
                width: window.width,
                height: window.height,
                zIndex: window.zIndex,
            }}
            data-window-id={window.id}
            onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button")) return;
                kernel.windowManager.focus(window.id);
                if ((e.target as HTMLElement).closest(".window-bar")) {
                    startDrag(e, "move");
                }
            }}
        >
            <TitleBar window={window} onWindowContextMenu={onWindowContextMenu} />
            <main className="window-body">{children}</main>
            {window.state !== WindowState.Maximized &&
                ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((edge) => (
                    <div
                        key={edge}
                        className={`resize-handle resize-${edge}`}
                        onPointerDown={(e) => startDrag(e, edge)}
                        aria-hidden="true"
                    />
                ))}
        </div>
    );
}

export default WindowFrame;
