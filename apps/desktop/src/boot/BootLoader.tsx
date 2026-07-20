import { useEffect } from "react";
import { BootScreen } from "./BootScreen";
import { BootState, useBootStore } from "./bootStore";
import { Kernel } from "@nebula/kernel";

const sequence = [
    BootState.Loading,
    BootState.InitializeKernel,
    BootState.LoadFilesystem,
    BootState.LoadPackages,
    BootState.Login,
    BootState.Desktop,
];

export function BootLoader() {
    const state = useBootStore((s) => s.state);
    const setState = useBootStore((s) => s.setState);

    const kernel = new Kernel();

    useEffect(() => {
        let index = 0;

        const interval = setInterval(async () => {
            index++;

            await kernel.initialize();
            if (index >= sequence.length) {
                clearInterval(interval);
                return;
            }

            setState(sequence[index]);
        }, 700);

        return () => clearInterval(interval);
    }, [setState]);

    if (state === BootState.Desktop) {
        return <div>Desktop</div>;
    }

    return <BootScreen state={state} />;
}