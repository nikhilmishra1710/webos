import { ApplicationSDK, type ApplicationContext } from "../applications";
import { ApplicationRegistry } from "../applications/ApplicationRegistry";
import { FileSystemAPI, FileSystemManager } from "../fileSystem";
import type { ProcessManager } from "../process/ProcessManager";
import type { WindowManager } from "../window/WindowManager";
import type { WindowRestoreDetails } from "../window/Window";
import type { WindowState } from "../window/WindowState";
import { WindowEvents } from "../window/WindowEvents";
import { EventBus } from "../eventManager/EventBus";
import { ApplicationAPI } from "./RuntimeApi";
import { ApplicationEvents } from "./ApplicationEvents";
import type {
    RunningApplication,
    RunningApplicationInfo,
} from "./RunningApplication";

export interface WindowSessionOptions {
    bounds?: WindowRestoreDetails;
    state?: WindowState;
    zIndex?: number;
    focused?: boolean;
    minimizedFrom?: WindowState;
}

export interface LaunchOptions {
    args?: Record<string, unknown>;
    session?: WindowSessionOptions;
}

interface LaunchResult {
    processId: number;
}

export class ApplicationRuntime {
    private readonly registry: ApplicationRegistry;
    private readonly processManager: ProcessManager;
    private readonly windowManager: WindowManager;
    private readonly fileSystem: FileSystemManager;
    private readonly eventBus: EventBus;

    private readonly running = new Map<number, RunningApplication>();

    constructor(
        registry: ApplicationRegistry,
        processManager: ProcessManager,
        windowManager: WindowManager,
        fs: FileSystemManager,
        eventBus: EventBus,
    ) {
        this.registry = registry;
        this.processManager = processManager;
        this.windowManager = windowManager;
        this.fileSystem = fs;
        this.eventBus = eventBus;
    }

    launch(id: string, options?: LaunchOptions): LaunchResult {
        const application = this.registry.get(id);

        if (!application) {
            throw new Error(`Unknown application "${id}"`);
        }

        const existing = [...this.running.values()].find(
            (running) => running.application.id === id,
        );

        if (existing) {
            if (options?.args !== undefined) {
                existing.context.args = options.args;
                this.eventBus.publish(ApplicationEvents.LaunchRequested, {
                    applicationId: application.id,
                    processId: existing.processId,
                    args: options.args,
                });
            }
            existing.windows.forEach((window) =>
                this.windowManager.focus(window.id),
            );
            return { processId: existing.processId };
        }

        const process = this.processManager.spawn(application.id);
        const session = options?.session;

        const window = this.windowManager.create({
            processId: process.pid,
            title: application.name,
            applicationId: application.id,
            icon: application.icon,
            width: application.id === "terminal" ? 700 : application.id === "welcome" ? 700 : undefined,
            height:
              application.id === "terminal"
                ? 470
                : application.id === "welcome"
                ? 570
                : application.id === "contact"
                ? 640
                : application.id === "projects"
                ? 660
                : application.id === "writing"
                ? 660
                : undefined,
            bounds: session?.bounds,
            state: session?.state,
            zIndex: session?.zIndex,
            focused: session?.focused,
            minimizedFrom: session?.minimizedFrom,
        });

        const os = new ApplicationSDK(
            new FileSystemAPI(this.fileSystem),
            new ApplicationAPI(this),
        );

        const context: ApplicationContext = {
            processId: process.pid,
            windowId: window.id,
            os: os,
            args: options?.args,
        };

        const runningProcess: RunningApplication = {
            application: application,
            processId: process.pid,
            windows: [window],
            context: context,
        };

        this.running.set(process.pid, runningProcess);

        this.eventBus.publish(WindowEvents.Changed, null);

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

        return processes
            .filter((process) => process.state !== "terminated")
            .map(
                (process): RunningApplicationInfo => ({
                    applicationId: process.applicationId,
                    processId: process.pid,
                    state: process.state,
                    startedAt: process.startedAt,
                }),
            );
    }
}
