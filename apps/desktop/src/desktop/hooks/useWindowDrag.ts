import { useRef } from "react";
import type { PointerEventHandler } from "react";

import type { Window } from "@nebula/kernel";

import { useKernel } from "../../app/providers";

export function useWindowDrag(window: Window) {
    const kernel = useKernel();

    const dragState = useRef<{
        pointerX: number;
        pointerY: number;
        windowX: number;
        windowY: number;
        dragging: boolean;
    }>({
        pointerX: 0,
        pointerY: 0,
        windowX: 0,
        windowY: 0,
        dragging: false,
    });

    const onPointerDown: PointerEventHandler<HTMLElement> = (event) => {
        dragState.current = {
            pointerX: event.clientX,
            pointerY: event.clientY,
            windowX: window.x,
            windowY: window.y,
            dragging: true,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const onPointerMove: PointerEventHandler<HTMLElement> = (event) => {
        if (!dragState.current.dragging) {
            return;
        }

        const deltaX = event.clientX - dragState.current.pointerX;
        const deltaY = event.clientY - dragState.current.pointerY;

        kernel.windowManager.move(window.id, {
            x: dragState.current.windowX + deltaX,
            y: dragState.current.windowY + deltaY,
        });
    };

    const onPointerUp: PointerEventHandler<HTMLElement> = (event) => {
        dragState.current.dragging = false;

        event.currentTarget.releasePointerCapture(event.pointerId);
    };

    return {
        onPointerDown,
        onPointerMove,
        onPointerUp,
    };
}
