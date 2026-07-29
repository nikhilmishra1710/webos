import { createContext, useContext, type ReactNode } from "react";

import type { ApplicationContext } from "@nebula/kernel";

const Context = createContext<ApplicationContext | null>(null);

interface Props {
    context: ApplicationContext;
    children: ReactNode;
}

export function ApplicationProvider({ context, children }: Props) {
    return <Context.Provider value={context}>{children}</Context.Provider>;
}

export function useApplication() {
    const context = useContext(Context);

    if (!context) {
        throw new Error("ApplicationProvider missing.");
    }

    return context;
}

export function useOS() {
    return useApplication().os;
}
