import type { Window, WindowRestoreDetails } from "./Window";
import type { EventBus } from "../eventManager/EventBus";
import { WindowState } from "./WindowState";
import { WindowEvents } from "./WindowEvents";

export interface CreateWindowOptions {
    processId: number;
    applicationId?: string;
    title: string;
    icon?: React.ComponentType;
    width?: number;
    height?: number;
}

function isMobileViewport() {
    return typeof window !== "undefined" && window.innerWidth < 768;
}

function maximizedHeight() {
    if (typeof window === "undefined") return 500;
    return isMobileViewport() ? window.innerHeight : window.innerHeight - 64;
}

export class WindowManager {
    private readonly windows = new Map<string, Window>();
    private readonly eventBus: EventBus;
    private nextZIndex = 1;

    constructor(eventBus: EventBus) {
        this.eventBus = eventBus;
    }

    create(options: CreateWindowOptions): Window {
        const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
        const vh = typeof window === "undefined" ? 800 : window.innerHeight;
        const mobile = isMobileViewport();

        const preferredWidth = options.width ?? 760;
        const preferredHeight = options.height ?? 570;
        const width = mobile ? vw : Math.min(preferredWidth, vw - 40);
        const height = mobile ? vh : Math.min(preferredHeight, vh - 100);
        const offset = (this.windows.size % 3) * 24;
        const x = mobile
            ? 0
            : Math.max(20, Math.min((vw - width) / 2 + offset, vw - width));
        const y = mobile
            ? 0
            : Math.max(20, Math.min(100 + offset, vh - height - 70));

        const restore: WindowRestoreDetails = {
            x: Math.max(20, Math.min((vw - Math.min(preferredWidth, vw - 40)) / 2, vw - Math.min(preferredWidth, vw - 40))),
            y: Math.max(20, Math.min(100, vh - Math.min(preferredHeight, vh - 100) - 70)),
            width: Math.min(preferredWidth, vw - 40),
            height: Math.min(preferredHeight, vh - 100),
        };

        const created: Window = {
            id: crypto.randomUUID(),
            processId: options.processId,
            title: options.title,
            applicationId: options.applicationId,
            x,
            y,
            width,
            height,
            state: mobile ? WindowState.Maximized : WindowState.Normal,
            focused: false,
            zIndex: this.nextZIndex++,
            icon: options.icon,
            restore,
        };

        this.windows.set(created.id, created);
        this.focus(created.id);

        return created;
    }

    remove(id: string): void {
        const removed = this.windows.get(id);
        this.windows.delete(id);

        if (removed?.focused) {
            const remaining = [...this.windows.values()]
                .filter((w) => w.state !== WindowState.Minimized)
                .sort((a, b) => b.zIndex - a.zIndex);
            if (remaining.length) {
                remaining[0].focused = true;
            }
        }

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    get(id: string): Window | undefined {
        return this.windows.get(id);
    }

    list(): readonly Window[] {
        return [...this.windows.values()];
    }

    focus(id: string): void {
        const target = this.get(id);
        if (!target) return;

        if (target.state === WindowState.Minimized) {
            if (target.minimizedFrom === WindowState.Maximized) {
                target.state = WindowState.Maximized;
                target.x = 0;
                target.y = 0;
                target.width = globalThis.innerWidth;
                target.height = maximizedHeight();
            } else {
                target.state = WindowState.Normal;
                target.x = target.restore.x;
                target.y = target.restore.y;
                target.width = target.restore.width;
                target.height = target.restore.height;
            }
            target.minimizedFrom = undefined;
        }

        for (const other of this.windows.values()) {
            other.focused = other.id === id;
        }
        target.zIndex = this.nextZIndex++;
        this.eventBus.publish(WindowEvents.Changed, null);
    }

    move(id: string, position: { x: number; y: number; width?: number; height?: number }) {
        const window = this.windows.get(id);

        if (!window) {
            return;
        }

        window.x = position.x;
        window.y = position.y;
        if (position.width !== undefined) window.width = position.width;
        if (position.height !== undefined) window.height = position.height;

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    minimize(id: string) {
        const window = this.windows.get(id);

        if (!window || window.state === WindowState.Minimized) {
            return;
        }

        const wasFocused = window.focused;
        if (window.state === WindowState.Maximized) {
            window.minimizedFrom = WindowState.Maximized;
        } else {
            window.minimizedFrom = undefined;
            window.restore = this.makeRestoreSnapshot(window);
        }
        window.state = WindowState.Minimized;
        window.focused = false;

        if (wasFocused) {
            const remaining = [...this.windows.values()]
                .filter((w) => w.id !== id && w.state !== WindowState.Minimized)
                .sort((a, b) => b.zIndex - a.zIndex);
            if (remaining.length) {
                for (const other of this.windows.values()) {
                    other.focused = other.id === remaining[0].id;
                }
                remaining[0].zIndex = this.nextZIndex++;
            }
        }

        this.eventBus.publish(WindowEvents.Changed, null);
    }

    maximize(id: string) {
        const window = this.windows.get(id);

        if (!window) {
            return;
        }

        if (window.state !== WindowState.Maximized) {
            window.restore = this.makeRestoreSnapshot(window);
        }
        window.state = WindowState.Maximized;
        window.minimizedFrom = undefined;
        window.x = 0;
        window.y = 0;
        window.width = globalThis.innerWidth;
        window.height = maximizedHeight();
        this.focus(id);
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

        window.state = WindowState.Normal;
        window.minimizedFrom = undefined;
        window.x = window.restore.x;
        window.y = window.restore.y;
        window.height = window.restore.height;
        window.width = window.restore.width;
        this.focus(id);
    }

    toggleMinimise(id: string) {
        const window = this.windows.get(id);

        if (!window) return;

        if (window.state === WindowState.Minimized) {
            this.focus(id);
        } else {
            this.minimize(id);
        }
    }
}
