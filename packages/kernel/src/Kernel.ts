import { ServiceRegistry } from "./services/serviceRegistry";

export class Kernel {
    private readonly services = new ServiceRegistry();

    async initialize() {
        await this.services.initializeAll();
    }

    get registry() {
        return this.services;
    }
}