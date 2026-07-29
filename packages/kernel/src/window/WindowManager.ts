import type { Window, WindowRestoreDetails } from "./Window";
import { EventBus } from "../eventManager/EventBus";
import { WindowState } from "./WindowState";
import { WindowEvents } from "./WindowEvents";

export interface CreateWindowOptions {
    processId: number;
    title: string;
    icon?: React.ComponentType;
}

export class WindowManager {
    private readonly windows = new Map<string, Window>();
    private readonly eventBus;
    private nextZIndex = 1;

    constructor(eventBus: EventBus) {
        this.eventBus = eventBus;
    }

    create(options: CreateWindowOptions): Window {
        const window: Window = {
            id: crypto.randomUUID(),
            processId: options.processId,
            title: options.title,
            x: 120,
            y: 120,
            width: 700,
            height: 500,
            state: WindowState.Normal,
            focused: true,
            zIndex: this.nextZIndex++,
            icon: options.icon,
            restore: { x: 120, y: 120, width: 700, height: 500 },
        };

        this.windows.set(window.id, window);
        this.focus(window.id);
        this.eventBus.publish(WindowEvents.Changed, null);

        return window
    }

    remove(id: string): void {
        this.windows.delete(id);

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    get(id: string): Window | undefined {
        return this.windows.get(id);
    }

    list(): readonly Window[] {
        return [...this.windows.values()];
    }

    focus(id: string): void {
        const window = this.get(id);
        if (!window) return;
        window.focused = true;
        window.zIndex = this.nextZIndex++;
        this.eventBus.publish(WindowEvents.Changed, null);
    }

    move(id: string, position: { x: number; y: number }) {
        const window = this.windows.get(id);

        if (!window) {
            return;
        }

        window.x = position.x;
        window.y = position.y;

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    minimize(id: string) {
        const window = this.windows.get(id);

        if (!window) {
            return;
        }

        window.state = WindowState.Minimized;
        window.restore = this.makeRestoreSnapshot(window);
        window.focused = false;
        this.eventBus.publish(WindowEvents.Changed, null);
    }

    maximize(id: string) {
        const window = this.windows.get(id);

        if (!window) {
            return;
        }

        window.state = WindowState.Maximized;
        window.restore = this.makeRestoreSnapshot(window);
        window.x = 0;
        window.y = 0;
        window.height = 1200;
        window.width = 800;
        this.eventBus.publish(WindowEvents.Changed, null);
    }

    private makeRestoreSnapshot(window: Window): WindowRestoreDetails {
        return {
            x: window.x,
            y: window.y,
            height: window.height,
            width: window.width,
        };
    }

    restore(id: string) {
        const window = this.windows.get(id);

        if (!window) return;

        window.x = window.restore.x;
        window.y = window.restore.y;
        window.height = window.restore.height;
        window.width = window.restore.width;

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    toggleMinimise(id: string) {
        const window = this.windows.get(id);

        if (!window) return;

        if (window.state === WindowState.Minimized) {
            window.state = WindowState.Normal;
            this.restore(id);
            this.focus(id);
        } else {
            window.state = WindowState.Minimized;
            this.minimize(id);
        }
    }
}
