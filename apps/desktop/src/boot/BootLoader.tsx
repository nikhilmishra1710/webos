import { useEffect } from "react";
import { BootScreen } from "./BootScreen";
import { BootState, useBootStore } from "./bootStore";
import { Desktop } from "../desktop/Desktop";
import { useKernel } from "../app/providers";

export function BootLoader() {
    const kernel = useKernel();
    const state = useBootStore((s) => s.state);
    const setState = useBootStore((s) => s.setState);

    useEffect(() => {
        void kernel.initialize(setState);
    }, [kernel, setState]);

    if (state === BootState.Desktop) {
        return <Desktop />;
    }

    return <BootScreen state={state} />;
}
