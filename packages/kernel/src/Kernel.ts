import { BootState } from "../../../apps/desktop/src/boot/bootStore";
import type { ApplicationManifest } from "./applications";
import { ApplicationRegistry } from "./applications/ApplicationRegistry";
import { ApplicationRuntime } from "./runtime/ApplicationRuntime";
import { ServiceRegistry } from "./services/ServiceRegistry";
import { ProcessManager } from "./process/ProcessManager";
import { WindowManager } from "./window/WindowManager";
import { EventBus } from "./eventManager/EventBus";

export class Kernel {
    public readonly applications = new ApplicationRegistry();
    public readonly processManager = new ProcessManager();
    public readonly eventBus = new EventBus();
    public readonly windowManager = new WindowManager(this.eventBus);
    public readonly runtime = new ApplicationRuntime(
        this.applications,
        this.processManager,
        this.windowManager,
    );

    private readonly services = new ServiceRegistry();

    constructor() {}

    registerApplication(application: ApplicationManifest) {
        this.applications.register(application);
    }

    async initialize(onProgress: (state: BootState) => void): Promise<void> {
        onProgress(BootState.InitializeKernel);

        await this.initializeServices();

        onProgress(BootState.LoadFilesystem);

        await this.mountFilesystem();

        onProgress(BootState.LoadPackages);

        await this.loadApplications();

        onProgress(BootState.Login);

        await this.restoreSession();

        onProgress(BootState.Desktop);
    }

    private async initializeServices() {
        await this.services.initializeAll();
    }

    private async mountFilesystem() {}

    private async loadApplications() {
        // implemented later
    }

    private async restoreSession() {}
}
