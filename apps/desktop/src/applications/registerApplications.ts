import { Kernel } from "@nebula/kernel";

import { CalculatorApp } from "./calculator";
import { FileSystemInspector } from "./fileSystemInspector";

export function registerApplications(kernel: Kernel) {
    kernel.registerApplication({
        id: "calculator",
        name: "Calculator",
        version: "1.0.0",
        component: CalculatorApp,
    });

    kernel.registerApplication({
        id: "fileSystem",
        name: "File System",
        version: "1.0.0",
        component: FileSystemInspector,
    });
}
