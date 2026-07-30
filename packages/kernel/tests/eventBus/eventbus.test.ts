import { describe, expect, it, vi } from "vitest";
import { EventBus } from "../../src/eventManager";

describe("EventBus", () => {
    it("calls a subscribed listener", () => {
        const bus = new EventBus();

        const listener = vi.fn();

        bus.subscribe("test", listener);

        bus.publish("test", null);

        expect(listener).toHaveBeenCalledTimes(1);
    });

    it("passes the payload to listeners", () => {
        const bus = new EventBus();

        const listener = vi.fn();

        const payload = {
            id: 42,
            name: "calculator",
        };

        bus.subscribe("app.started", listener);

        bus.publish("app.started", payload);

        expect(listener).toHaveBeenCalledWith(payload);
    });

    it("does not notify listeners of other events", () => {
        const bus = new EventBus();

        const listener = vi.fn();

        bus.subscribe("window.created", listener);

        bus.publish("filesystem.changed", null);

        expect(listener).not.toHaveBeenCalled();
    });

    it("supports multiple listeners", () => {
        const bus = new EventBus();

        const a = vi.fn();
        const b = vi.fn();

        bus.subscribe("event", a);
        bus.subscribe("event", b);

        bus.publish("event", null);

        expect(a).toHaveBeenCalledOnce();
        expect(b).toHaveBeenCalledOnce();
    });

    it("allows unsubscribing", () => {
        const bus = new EventBus();

        const listener = vi.fn();

        const unsubscribe = bus.subscribe("event", listener);

        unsubscribe();

        bus.publish("event", null);

        expect(listener).not.toHaveBeenCalled();
    });

    it("does not throw when publishing an event with no listeners", () => {
        const bus = new EventBus();

        expect(() => bus.publish("unknown", null)).not.toThrow();
    });
});