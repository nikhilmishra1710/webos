import { describe, it, expect } from "vitest";
import { EventBus } from "../../src/eventManager";

describe("EventBus", () => {
    it("publishes events", () => {
        const bus = new EventBus();

        let received = false;

        bus.subscribe("hello", () => {
            received = true;
        });

        bus.publish("hello", null);

        expect(received).toBe(true);
    });
});
