import { ApplicationRegistry } from "../applications/ApplicationRegistry";
import type { ProcessManager } from "../process/ProcessManager";

interface LaunchResult {
    processId: number;
}

export class ApplicationRuntime {
    private readonly registry: ApplicationRegistry;
    private readonly processManager: ProcessManager;
    constructor(
        registry: ApplicationRegistry,
        processManager: ProcessManager
    ) { this.registry = registry; this.processManager = processManager }

    launch(id: string): LaunchResult {
        const app = this.registry.get(id);

        if (!app) {
            throw new Error(`Unknown application "${id}"`);
        }

        const process =
            this.processManager.spawn(app.id);

        return {
            processId: process.pid,
        };
    }
}