import type { Window } from "@nebula/kernel/src/window/Window";
import type { ReactNode } from "react";
import { useKernel } from "../app/providers/KernelProvider";
import { useWindowDrag } from "./hooks/useWindowDrag";

interface WindowFrameProps {
  children: ReactNode;
  window: Window;
}

function WindowFrame({ children, window }: WindowFrameProps) {
  const kernel = useKernel();
  const drag = useWindowDrag(window);
  return (
    <div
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
      <header
        onPointerDown={drag.onPointerDown}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
      >
        {window.title}
      </header>

      <main>{children}</main>
    </div>
  );
}

export default WindowFrame;
