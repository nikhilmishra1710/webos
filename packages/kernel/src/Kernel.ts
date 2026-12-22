import { BootState } from "../../../apps/desktop/src/boot/bootStore";
import { type ApplicationManifest } from "./applications";
import { ApplicationRegistry } from "./applications/ApplicationRegistry";
import { ApplicationRuntime } from "./runtime/ApplicationRuntime";
import { ServiceRegistry } from "./services/ServiceRegistry";
import { ProcessManager } from "./process/ProcessManager";
import { WindowManager } from "./window/WindowManager";
import { EventBus } from "./eventManager/EventBus";
import { FileSystemManager } from "./fileSystem";

export class Kernel {
    public readonly applications: ApplicationRegistry;
    public readonly processManager: ProcessManager;
    public readonly eventBus: EventBus;
    public readonly windowManager: WindowManager;
    public readonly fileSystem: FileSystemManager;
    public readonly runtime: ApplicationRuntime;

    private readonly services: ServiceRegistry;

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
    }

    registerApplication(application: ApplicationManifest) {
        this.applications.register(application);
    }

    async initialize(onProgress: (state: BootState) => void): Promise<void> {
        onProgress(BootState.InitializeKernel);
        await this.sleep(400);

        await this.initializeServices();

        onProgress(BootState.LoadFilesystem);
        await this.sleep(300);

        await this.mountFilesystem();

        onProgress(BootState.LoadPackages);
        await this.sleep(300);

        await this.loadApplications();

        onProgress(BootState.Login);
        await this.sleep(400);

        await this.restoreSession();

        onProgress(BootState.Desktop);
    }

    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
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
