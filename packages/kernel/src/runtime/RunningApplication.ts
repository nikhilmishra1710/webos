import type { Application } from "../applications/Application";
import type { ApplicationContext } from "../applications/ApplicationContext";
import type { ProcessState } from "../process/ProcessState";
import type { Window } from "../window";

export interface RunningApplication {
    application: Application;
    processId: number;
    windows: Window[];
    context: ApplicationContext;
}

export interface RunningApplicationInfo {
    applicationId: string;
    processId: number;
    state: ProcessState;
    startedAt: Date;
}
