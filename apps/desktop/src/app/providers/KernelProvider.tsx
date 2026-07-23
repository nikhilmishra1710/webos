import {
    createContext,
    useContext,
    type ReactNode,
} from "react";

import { Kernel } from "@nebula/kernel";

const KernelContext = createContext<Kernel | null>(null);

interface KernelProviderProps {
    kernel: Kernel;
    children: ReactNode;
}

export function KernelProvider({
    kernel,
    children,
}: KernelProviderProps) {
    return (
        <KernelContext.Provider value={kernel}>
            {children}
        </KernelContext.Provider>
    );
}

export function useKernel(): Kernel {
    const kernel = useContext(KernelContext);

    if (!kernel) {
        throw new Error(
            "useKernel must be used inside KernelProvider."
        );
    }

    return kernel;
}