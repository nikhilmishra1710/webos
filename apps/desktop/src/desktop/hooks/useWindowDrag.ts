import { useRef } from "react";

import type { Window, WindowState } from "@nebula/kernel";

import { useKernel } from "../../app/providers";

export function useWindowDrag(window: Window) {
    const kernel = useKernel();

    const dragState = useRef<{
        pointerX: number;
        pointerY: number;
        windowX: number;
        windowY: number;
        windowWidth: number;
        windowHeight: number;
        dragging: boolean;
    }>({
        pointerX: 0,
        pointerY: 0,
        windowX: 0,
        windowY: 0,
        windowWidth: 0,
        windowHeight: 0,
        dragging: false,
    });

    const clampX = (x: number, width: number) =>
        Math.max(0, Math.min(globalThis.innerWidth - width, x));

    const clampY = (y: number, height: number) =>
        Math.max(0, Math.min(globalThis.innerHeight - height - 64, y));

    const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
        if (event.button !== 0 || window.state === WindowState.Maximized) return;
        event.preventDefault();

        dragState.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            windowX: window.x,
            windowY: window.y,
            windowWidth: window.width,
            windowHeight: window.height,
            dragging: true,
        };

        kernel.windowManager.focus(window.id);

        const onMove = (e: PointerEvent) => {
            if (!dragState.current.dragging) return;

            const dx = e.clientX - dragState.current.pointerX;
            const dy = e.clientY - dragState.current.pointerY;

            kernel.windowManager.move(window.id, {
                x: clampX(
                    dragState.current.windowX + dx,
                    dragState.current.windowWidth
                ),
                y: clampY(
                    dragState.current.windowY + dy,
                    dragState.current.windowHeight
                ),
            });
        };

        const onUp = (e: PointerEvent) => {
            dragState.current.dragging = false;
            globalThis.removeEventListener("pointermove", onMove);
            globalThis.removeEventListener("pointerup", onUp);

            // Aero-snap based on window position
            if (window.y < 12) {
                kernel.windowManager.maximize(window.id);
            } else if (window.x < 12) {
                kernel.windowManager.move(window.id, {
                    x: 0,
                    y: 0,
                    width: Math.floor(globalThis.innerWidth / 2),
                    height: globalThis.innerHeight - 64,
                });
            } else if (
                window.x > globalThis.innerWidth - 12 - window.width
            ) {
                kernel.windowManager.move(window.id, {
                    x: Math.floor(globalThis.innerWidth / 2),
                    y: 0,
                    width: Math.floor(globalThis.innerWidth / 2),
                    height: globalThis.innerHeight - 64,
                });
            }
        };

        globalThis.addEventListener("pointermove", onMove);
        globalThis.addEventListener("pointerup", onUp);
    };

    return { onPointerDown };
}
