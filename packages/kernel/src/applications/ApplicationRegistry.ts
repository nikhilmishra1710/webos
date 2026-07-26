import type { ApplicationManifest } from "./ApplicationManifest";

export class ApplicationRegistry {
    private readonly applications = new Map<string, ApplicationManifest>();

    register(application: ApplicationManifest): void {
        if (this.applications.has(application.id)) {
            throw new Error(
                `Application "${application.id}" is already registered.`,
            );
        }

        this.applications.set(application.id, application);
    }

    unregister(id: string): void {
        this.applications.delete(id);
    }

    get(id: string): ApplicationManifest | undefined {
        return this.applications.get(id);
    }

    has(id: string): boolean {
        return this.applications.has(id);
    }

    list(): readonly ApplicationManifest[] {
        return [...this.applications.values()];
    }

    clear(): void {
        this.applications.clear();
    }
}
