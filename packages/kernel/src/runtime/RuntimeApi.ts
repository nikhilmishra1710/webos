import { ApplicationRuntime } from "./ApplicationRuntime";
import type { RunningApplicationInfo } from "./RunningApplication";

export class ApplicationAPI {
    private readonly runtime: ApplicationRuntime;

    constructor(runtime: ApplicationRuntime) {
        this.runtime = runtime;
    }

    list(): readonly RunningApplicationInfo[] {
        return this.runtime.list();
    }

    // get(id: string): RunningApplicationInfo | undefined;

    // suspend(id: string): void;

    // resume(id: string): void;

    // terminate(id: string): void;
}
