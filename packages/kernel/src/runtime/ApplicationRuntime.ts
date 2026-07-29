import { ApplicationSDK, type ApplicationContext } from "../applications";
import { ApplicationRegistry } from "../applications/ApplicationRegistry";
import { FileSystemAPI, FileSystemManager } from "../fileSystem";
import type { ProcessManager } from "../process/ProcessManager";
import type { WindowManager } from "../window/WindowManager";
import type { RunningApplication } from "./RunningApplication";

interface LaunchResult {
    processId: number;
}

export class ApplicationRuntime {
    private readonly registry: ApplicationRegistry;
    private readonly processManager: ProcessManager;
    private readonly windowManager: WindowManager;
    private readonly fileSystem: FileSystemManager;

    private readonly running = new Map<string, RunningApplication>();

    constructor(
        registry: ApplicationRegistry,
        processManager: ProcessManager,
        windowManager: WindowManager,
        fs: FileSystemManager,
    ) {
        this.registry = registry;
        this.processManager = processManager;
        this.windowManager = windowManager;
        this.fileSystem = fs;
    }

    launch(id: string): LaunchResult {
        const application = this.registry.get(id);

        if (!application) {
            throw new Error(`Unknown application "${id}"`);
        }

        const process = this.processManager.spawn(application.id);

        const window = this.windowManager.create({
            processId: process.pid,
            title: application.name,
            icon: application.icon,
        });

        const os = new ApplicationSDK(new FileSystemAPI(this.fileSystem));

        const context: ApplicationContext = {
            processId: process.pid,
            windowId: window.id,
            os: os,
        };

        const runningProcess: RunningApplication = {
            application: application,
            processId: process.pid,
            windowId: window.id,
            context: context,
        };

        this.running.set(window.id, runningProcess);

        return {
            processId: process.pid,
        };
    }

    closeWindow(id: string) {
        this.windowManager.remove(id);
        this.running.delete(id);
    }

    getRunningApplication(id: string) {
        return this.running.get(id);
    }
}
