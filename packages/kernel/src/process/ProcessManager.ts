import type { Process } from "./Process";
import { ProcessState } from "./ProcessState";

export class ProcessManager {
    private nextPid = 1;

    private readonly processes = new Map<number, Process>();

    spawn(applicationId: string): Process {
        const process: Process = {
            pid: this.nextPid++,
            applicationId,
            state: ProcessState.Running,
            startedAt: new Date(),
        };

        this.processes.set(process.pid, process);

        return process;
    }

    terminate(pid: number): void {
        const process = this.processes.get(pid);

        if (!process) {
            return;
        }

        process.state = ProcessState.Terminated;
    }

    suspend(pid: number): void {
        const process = this.processes.get(pid);

        if (!process) {
            return;
        }

        process.state = ProcessState.Suspended;
    }

    resume(pid: number): void {
        const process = this.processes.get(pid);

        if (!process) {
            return;
        }

        process.state = ProcessState.Running;
    }

    get(pid: number): Process | undefined {
        return this.processes.get(pid);
    }

    list(): readonly Process[] {
        return [...this.processes.values()];
    }
}
