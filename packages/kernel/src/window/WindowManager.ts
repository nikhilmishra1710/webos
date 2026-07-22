import type { Window } from "./Window";

export class WindowManager {
    private readonly windows = new Map<string, Window>();

    create(window: Window): void {
        this.windows.set(window.id, window);
    }

    remove(id: string): void {
        this.windows.delete(id);
    }

    get(id: string): Window | undefined {
        return this.windows.get(id);
    }

    list(): readonly Window[] {
        return [...this.windows.values()];
    }
}