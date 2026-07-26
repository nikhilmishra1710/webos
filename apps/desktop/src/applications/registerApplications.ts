import { Kernel } from "@nebula/kernel";

import { CalculatorApp } from "./calculator";

export function registerApplications(kernel: Kernel) {
    kernel.registerApplication({
        id: "calculator",
        name: "Calculator",
        version: "1.0.0",
        component: CalculatorApp,
    });
}
