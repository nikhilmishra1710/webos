import type { ApplicationSDK } from "./ApplicationSDK";

export interface ApplicationContext {
    processId: number;
    windowId: string;
    os: ApplicationSDK;
    args?: Record<string, unknown>;
}
