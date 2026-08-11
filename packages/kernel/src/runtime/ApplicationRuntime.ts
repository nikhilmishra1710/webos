import { ApplicationSDK, type ApplicationContext } from "../applications";
import { ApplicationRegistry } from "../applications/ApplicationRegistry";
import { FileSystemAPI, FileSystemManager } from "../fileSystem";
import type { ProcessManager } from "../process/ProcessManager";
import type { WindowManager } from "../window/WindowManager";
import { ApplicationAPI } from "./RuntimeApi";
import type {
    RunningApplication,
    RunningApplicationInfo,
} from "./RunningApplication";

interface LaunchResult {
    processId: number;
}

export class ApplicationRuntime {
    private readonly registry: ApplicationRegistry;
    private readonly processManager: ProcessManager;
    private readonly windowManager: WindowManager;
    private readonly fileSystem: FileSystemManager;

    private readonly running = new Map<number, RunningApplication>();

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

        const os = new ApplicationSDK(
            new FileSystemAPI(this.fileSystem),
            new ApplicationAPI(this),
        );

        const context: ApplicationContext = {
            processId: process.pid,
            windowId: window.id,
            os: os,
        };

        const runningProcess: RunningApplication = {
            application: application,
            processId: process.pid,
            windows: [window],
            context: context,
        };

        this.running.set(process.pid, runningProcess);

        return {
            processId: process.pid,
        };
    }

    kill(pid: number) {
        const runningProcess = this.running.get(pid);
        if (!runningProcess) return;
        runningProcess.windows.forEach((window) => {
            this.windowManager.remove(window.id);
        });
        this.processManager.terminate(pid);
        this.running.delete(pid);
    }

    getRunningApplication(pid: number) {
        return this.running.get(pid);
    }

    list(): readonly RunningApplicationInfo[] {
        const processes = this.processManager.list();

        return processes.map(
            (process): RunningApplicationInfo => ({
                applicationId: process.applicationId,
                processId: process.pid,
                state: process.state,
                startedAt: process.startedAt,
            }),
        );
    }
}
