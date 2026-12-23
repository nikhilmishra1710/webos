import { BootState } from "../../../apps/desktop/src/boot/bootStore";
import { type ApplicationManifest } from "./applications";
import { ApplicationRegistry } from "./applications/ApplicationRegistry";
import { ApplicationRuntime } from "./runtime/ApplicationRuntime";
import { ServiceRegistry } from "./services/ServiceRegistry";
import { ProcessManager } from "./process/ProcessManager";
import { WindowManager } from "./window/WindowManager";
import type { WindowRestoreDetails } from "./window/Window";
import { WindowState } from "./window/WindowState";
import { WindowEvents } from "./window/WindowEvents";
import { EventBus } from "./eventManager/EventBus";
import { FileSystemManager } from "./fileSystem";

export const SESSION_STORAGE_KEY = "portfolio-os-session";
const SESSION_VERSION = 1;

interface SerializedWindow {
    applicationId: string;
    x: number;
    y: number;
    width: number;
    height: number;
    restore: WindowRestoreDetails;
    state: WindowState;
    focused: boolean;
    zIndex: number;
    minimizedFrom?: WindowState;
    args?: Record<string, unknown>;
}

interface SerializedSession {
    version: number;
    windows: SerializedWindow[];
}

export interface InitializeOptions {
    instant?: boolean;
    skipDelays?: () => boolean;
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function isWindowState(value: unknown): value is WindowState {
    return value === "normal" || value === "Minimized" || value === "Maximized";
}

function isRestoreDetails(value: unknown): value is WindowRestoreDetails {
    if (!value || typeof value !== "object") return false;
    const details = value as Record<string, unknown>;
    return (
        isFiniteNumber(details.x) &&
        isFiniteNumber(details.y) &&
        isFiniteNumber(details.width) &&
        isFiniteNumber(details.height)
    );
}

function isSerializedWindow(value: unknown): value is SerializedWindow {
    if (!value || typeof value !== "object") return false;
    const window = value as Record<string, unknown>;
    return (
        typeof window.applicationId === "string" &&
        isFiniteNumber(window.x) &&
        isFiniteNumber(window.y) &&
        isFiniteNumber(window.width) &&
        isFiniteNumber(window.height) &&
        isRestoreDetails(window.restore) &&
        isWindowState(window.state) &&
        typeof window.focused === "boolean" &&
        isFiniteNumber(window.zIndex) &&
        (window.minimizedFrom === undefined ||
            isWindowState(window.minimizedFrom)) &&
        (window.args === undefined ||
            (typeof window.args === "object" && window.args !== null))
    );
}

export class Kernel {
    public readonly applications: ApplicationRegistry;
    public readonly processManager: ProcessManager;
    public readonly eventBus: EventBus;
    public readonly windowManager: WindowManager;
    public readonly fileSystem: FileSystemManager;
    public readonly runtime: ApplicationRuntime;

    private readonly services: ServiceRegistry;
    private restoringSession = false;
    private sessionSaveTimer: ReturnType<typeof setTimeout> | null = null;

    constructor() {
        this.applications = new ApplicationRegistry();
        this.processManager = new ProcessManager();
        this.eventBus = new EventBus();
        this.windowManager = new WindowManager(this.eventBus);
        this.fileSystem = new FileSystemManager(this.eventBus);
        this.runtime = new ApplicationRuntime(
            this.applications,
            this.processManager,
            this.windowManager,
            this.fileSystem,
            this.eventBus,
        );
        this.services = new ServiceRegistry();

        this.eventBus.subscribe(WindowEvents.Changed, () => {
            this.scheduleSessionSave();
        });

        if (typeof window !== "undefined") {
            window.addEventListener("beforeunload", () => {
                this.cancelScheduledSessionSave();
                this.persistSession();
            });
        }
    }

    registerApplication(application: ApplicationManifest) {
        this.applications.register(application);
    }

    async initialize(
        onProgress: (state: BootState) => void,
        options: InitializeOptions = {},
    ): Promise<void> {
        onProgress(BootState.InitializeKernel);
        await this.sleep(400, options);

        await this.initializeServices();

        onProgress(BootState.LoadFilesystem);
        await this.sleep(300, options);

        await this.mountFilesystem();

        onProgress(BootState.LoadPackages);
        await this.sleep(300, options);

        await this.loadApplications();

        onProgress(BootState.Login);
        await this.sleep(400, options);

        await this.restoreSession();

        onProgress(BootState.Desktop);
    }

    private async sleep(ms: number, options: InitializeOptions): Promise<void> {
        if (options.instant) return;
        let remaining = ms;
        while (remaining > 0) {
            if (options.skipDelays?.()) return;
            const step = Math.min(50, remaining);
            await new Promise((resolve) => setTimeout(resolve, step));
            remaining -= step;
        }
    }

    private async initializeServices() {
        await this.services.initializeAll();
    }

    private async mountFilesystem() {}

    private async loadApplications() {
        // implemented later
    }

    private readSession(): SerializedSession | null {
        try {
            if (typeof localStorage === "undefined") return null;
            const raw = localStorage.getItem(SESSION_STORAGE_KEY);
            if (!raw) return null;
            const parsed: unknown = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return null;
            const data = parsed as Record<string, unknown>;
            if (
                data.version !== SESSION_VERSION ||
                !Array.isArray(data.windows) ||
                !data.windows.every(isSerializedWindow)
            ) {
                return null;
            }
            return { version: SESSION_VERSION, windows: data.windows };
        } catch {
            return null;
        }
    }

    private serializeSession(): SerializedSession {
        const windows: SerializedWindow[] = [];

        for (const window of this.windowManager.list()) {
            const running = this.runtime.getRunningApplication(window.processId);
            if (!running) continue;

            windows.push({
                applicationId: running.application.id,
                x: window.x,
                y: window.y,
                width: window.width,
                height: window.height,
                restore:
                    window.state === WindowState.Normal
                        ? {
                              x: window.x,
                              y: window.y,
                              width: window.width,
                              height: window.height,
                          }
                        : { ...window.restore },
                state: window.state,
                focused: window.focused,
                zIndex: window.zIndex,
                minimizedFrom: window.minimizedFrom,
                args: running.context.args,
            });
        }

        windows.sort((a, b) => a.zIndex - b.zIndex);
        return { version: SESSION_VERSION, windows };
    }

    private persistSession() {
        try {
            if (typeof localStorage === "undefined") return;
            localStorage.setItem(
                SESSION_STORAGE_KEY,
                JSON.stringify(this.serializeSession()),
            );
        } catch {
            // Storage can be unavailable in private or restricted contexts.
        }
    }

    private scheduleSessionSave() {
        if (this.restoringSession) return;
        if (this.sessionSaveTimer !== null) clearTimeout(this.sessionSaveTimer);
        this.sessionSaveTimer = setTimeout(() => {
            this.sessionSaveTimer = null;
            if (!this.restoringSession) this.persistSession();
        }, 120);
    }

    private cancelScheduledSessionSave() {
        if (this.sessionSaveTimer !== null) {
            clearTimeout(this.sessionSaveTimer);
            this.sessionSaveTimer = null;
        }
    }

    private async restoreSession() {
        const session = this.readSession();
        if (!session || session.windows.length === 0) return;

        this.restoringSession = true;
        try {
            const ordered = [...session.windows].sort(
                (a, b) => a.zIndex - b.zIndex,
            );

            for (const entry of ordered) {
                if (!this.applications.has(entry.applicationId)) continue;

                try {
                    this.runtime.launch(entry.applicationId, {
                        args: entry.args,
                        session: {
                            bounds: entry.restore,
                            state: entry.state,
                            zIndex: entry.zIndex,
                            focused: entry.focused,
                            minimizedFrom: entry.minimizedFrom,
                        },
                    });
                } catch {
                    // Skip apps that can no longer be restored.
                }
            }
        } finally {
            this.restoringSession = false;
        }

        this.eventBus.publish(WindowEvents.Changed, null);
        this.scheduleSessionSave();
    }

    resetWorkspace() {
        this.cancelScheduledSessionSave();
        this.restoringSession = true;
        try {
            const running = this.runtime.list();
            for (const process of running) {
                this.runtime.kill(process.processId);
            }
        } finally {
            this.restoringSession = false;
        }
        this.persistSession();
        this.eventBus.publish(WindowEvents.Changed, null);
    }
}
