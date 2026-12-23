import { createContext } from "react";

import type { ApplicationContext as ApplicationContextType } from "@nebula/kernel";

export const AppContext = createContext<ApplicationContextType | null>(null);