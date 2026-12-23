import { useContext } from "react";

import { KernelContext } from "./KernelContext";

import type { Kernel } from "@nebula/kernel";

export function useKernel(): Kernel {
    const kernel = useContext(KernelContext);

    if (!kernel) {
        throw new Error("useKernel must be used inside KernelProvider.");
    }

    return kernel;
}