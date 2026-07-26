export const ProcessState = {
    Running: "running",
    Sleeping: "sleeping",
    Suspended: "suspended",
    Terminated: "terminated",
} as const;

// Extract the type so you can still use `ProcessState` as a type annotation
export type ProcessState = (typeof ProcessState)[keyof typeof ProcessState];
