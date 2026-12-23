export const ApplicationEvents = {
    LaunchRequested: "application.launch-requested",
} as const;

export interface ApplicationLaunchRequest {
    applicationId: string;
    processId: number;
    args?: Record<string, unknown>;
}
