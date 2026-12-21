import type { Window } from "@nebula/kernel/src/window/Window";
import type { ReactNode } from "react";
import { useKernel } from "../app/providers/KernelProvider";
import { TitleBar } from "./TitleBar";

interface WindowFrameProps {
    children: ReactNode;
    window: Window;
}

function WindowFrame({ children, window }: WindowFrameProps) {
    const kernel = useKernel();
    return (
        <div
            className="os-window"
            style={{
                position: "absolute",
                left: window.x,
                top: window.y,
                width: window.width,
                height: window.height,
                zIndex: window.zIndex,
            }}
            onPointerDown={() => kernel.windowManager.focus(window.id)}
        >
            <TitleBar window={window} />
            <main className="window-body">{children}</main>
        </div>
    );
}

export default WindowFrame;
