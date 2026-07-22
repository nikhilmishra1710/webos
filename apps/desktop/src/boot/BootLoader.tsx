import { useEffect } from "react";
import { Kernel } from "@nebula/kernel";

import { BootScreen } from "./BootScreen";
import { BootState, useBootStore } from "./bootStore";
import { Desktop } from "../desktop/Desktop";

interface BootLoaderProps {
    kernel: Kernel;
}

export function BootLoader({ kernel }: BootLoaderProps) {
    const state = useBootStore((s) => s.state);
    const setState = useBootStore((s) => s.setState);

    useEffect(() => {
        void kernel.initialize(setState);
    }, [kernel, setState]);

    if (state === BootState.Desktop) {
        return <Desktop kernel={kernel} />;
    }

    return <BootScreen state={state} />;
}