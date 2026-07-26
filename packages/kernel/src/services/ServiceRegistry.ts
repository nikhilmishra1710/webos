import type { Service } from "./Service";

export class ServiceRegistry {
    private readonly services = new Map<string, Service>();

    register(service: Service) {
        if (this.services.has(service.name)) {
            throw new Error(`Service '${service.name}' already registered.`);
        }

        this.services.set(service.name, service);
    }

    get<T extends Service>(name: string): T {
        const service = this.services.get(name);

        if (!service) {
            throw new Error(`Unknown service '${name}'.`);
        }

        return service as T;
    }

    async initializeAll() {
        for (const service of this.services.values()) {
            await service.initialize();
        }
    }
}
