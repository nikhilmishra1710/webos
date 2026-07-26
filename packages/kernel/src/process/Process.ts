import { ProcessState } from "./ProcessState";

export interface Process {
    pid: number;

    applicationId: string;

    state: ProcessState;

    startedAt: Date;
}
