import { useEffect, useState } from "react";
import type { Window } from '@nebula/kernel/src/window/Window'

import { useKernel } from "../../app/providers/KernelProvider";

export function useWindows(): readonly Window[] {
    const kernel = useKernel();

    const [windows, setWindows] = useState(() =>
        kernel.windowManager.list()
    );

    console.log("Starting useWindows");

    useEffect(() => {
        const refresh = () => {
            console.log("Refreshing");
            setWindows(kernel.windowManager.list());
        };

        // Sync once in case something changed before the effect ran.
        // refresh();

        return kernel.eventBus.subscribe(
            "window.changed",
            refresh
        );
    }, [kernel]);

    return windows;
}