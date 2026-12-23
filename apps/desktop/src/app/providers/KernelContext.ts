import { createContext } from "react";

import type { Kernel } from "@nebula/kernel";

export const KernelContext = createContext<Kernel | null>(null);