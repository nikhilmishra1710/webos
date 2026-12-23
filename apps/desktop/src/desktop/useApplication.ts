import { useContext } from "react";

import { AppContext } from "./ApplicationContext";

import type { ApplicationContext as ApplicationContextType } from "@nebula/kernel";

export function useApplication(): ApplicationContextType {
    const context = useContext(AppContext);

    if (!context) {
        throw new Error("ApplicationProvider missing.");
    }

    return context;
}

export function useOS() {
    return useApplication().os;
}