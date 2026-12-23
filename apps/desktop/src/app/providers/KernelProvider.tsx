import type { ReactNode } from "react";

import { KernelContext } from "./KernelContext";
import { Kernel } from "@nebula/kernel";

interface KernelProviderProps {
    kernel: Kernel;
    children: ReactNode;
}

export function KernelProvider({ kernel, children }: KernelProviderProps) {
    return (
        <KernelContext.Provider value={kernel}>
            {children}
        </KernelContext.Provider>
    );
}