import { useKernel } from "../app/providers";
import type { Window } from "@nebula/kernel/src/window/Window";
import WindowFrame from "./WindowFrame";
import { ApplicationProvider } from "./ApplicationProvider";

interface WindowHostProps {
    window: Window;
}

export function WindowHost({ window }: WindowHostProps) {
    const kernel = useKernel();
    console.log(window.processId);

    const running = kernel.runtime.getRunningApplication(window.processId);
    if (!running) {
        return null;
    }

    const Component = running.application.component;

    return (
        <WindowFrame window={window}>
            <ApplicationProvider context={running.context}>
                <Component />
            </ApplicationProvider>
        </WindowFrame>
    );
}
