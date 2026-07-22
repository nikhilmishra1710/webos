import { ApplicationRegistry } from "../applications/ApplicationRegistry";
import type { ProcessManager } from "../process/ProcessManager";
import type { WindowManager } from "../window/WindowManager";

interface LaunchResult {
    processId: number;
}

export class ApplicationRuntime {
    private readonly registry: ApplicationRegistry;
    private readonly processManager: ProcessManager;
    private readonly windowManager: WindowManager;

    constructor(
        registry: ApplicationRegistry,
        processManager: ProcessManager,
        windowManager: WindowManager
    ) { this.registry = registry; this.processManager = processManager; this.windowManager = windowManager }

    launch(id: string): LaunchResult {
        const application = this.registry.get(id);

        if (!application) {
            throw new Error(`Unknown application "${id}"`);
        }

        const process =
            this.processManager.spawn(application.id);

        this.windowManager.create({
            id: crypto.randomUUID(),
            processId: process.pid,
            title: application.name,
            x: 120,
            y: 120,
            width: 700,
            height: 500,
            focused: true,
            minimized: false,
            maximized: false,
        });

        return {
            processId: process.pid,
        };
    }
}