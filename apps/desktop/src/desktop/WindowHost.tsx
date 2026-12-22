import { useKernel } from "../app/providers";
import type { Window } from "@nebula/kernel/src/window/Window";
import WindowFrame from "./WindowFrame";
import { ApplicationProvider } from "./ApplicationProvider";

interface WindowHostProps {
    window: Window;
    onWindowContextMenu: (e: React.PointerEvent, windowId: string) => void;
}

export function WindowHost({ window, onWindowContextMenu }: WindowHostProps) {
    const kernel = useKernel();
    console.log(window.processId);

    const running = kernel.runtime.getRunningApplication(window.processId);
    if (!running) {
        return null;
    }

    const Component = running.application.component;

    return (
        <WindowFrame window={window} onWindowContextMenu={onWindowContextMenu}>
            <ApplicationProvider context={running.context}>
                <Component />
            </ApplicationProvider>
        </WindowFrame>
    );
}
