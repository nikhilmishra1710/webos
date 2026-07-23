import type { Window } from "./Window";
import { EventBus } from "../eventManager/EventBus";

export class WindowManager {
    private readonly windows = new Map<string, Window>();
    private readonly eventBus;

    constructor(
        eventBus: EventBus
    ) {
        this.eventBus = eventBus
    }

    create(window: Window) {
        this.windows.set(window.id, window);

        this.eventBus.publish(
            "window.changed",
            window,
        );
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