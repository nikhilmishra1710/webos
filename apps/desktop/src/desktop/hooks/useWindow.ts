import { useEffect, useState } from "react";
import type { Window } from '@nebula/kernel/src/window/Window'

import { useKernel } from "../../app/providers/KernelProvider";
import { WindowEvents } from "@nebula/kernel";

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

        return kernel.eventBus.subscribe(
            WindowEvents.Changed,
            refresh
        );
    }, [kernel]);

    return windows;
}