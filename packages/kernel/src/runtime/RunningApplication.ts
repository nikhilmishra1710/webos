import type { Application } from "../applications/Application";
import type { ApplicationContext } from "../applications/ApplicationContext";

export interface RunningApplication {
    application: Application;
    processId: number;
    windowId: string;
    context: ApplicationContext;
}
