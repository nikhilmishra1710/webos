import { type ReactNode } from "react";

import { AppContext } from "./ApplicationContext";

import type { ApplicationContext as ApplicationContextType } from "@nebula/kernel";

interface Props {
    context: ApplicationContextType;
    children: ReactNode;
}

export function ApplicationProvider({ context, children }: Props) {
    return <AppContext.Provider value={context}>{children}</AppContext.Provider>;
}