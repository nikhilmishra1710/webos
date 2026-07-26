type EventHandler<T> = (payload: T) => void;

export class EventBus {
    private handlers = new Map<string, Set<EventHandler<any>>>();

    subscribe<T>(event: string, handler: EventHandler<T>): () => void {
        console.log("Adding listener for event:", event);
        let listeners = this.handlers.get(event);

        if (!listeners) {
            console.log("No listener found for event:", event);
            listeners = new Set();
            this.handlers.set(event, listeners);
        }

        console.log("Registering handler for event:", event);
        listeners.add(handler);

        return () => listeners!.delete(handler);
    }

    publish<T>(event: string, payload: T) {
        console.log(`[EventBus] Publishing event: "${event}"`);

        const listeners = this.handlers.get(event);

        // 1. Check if the event exists and has listeners
        if (!listeners || listeners.size === 0) {
            console.warn(
                `[EventBus] ⚠️ No listeners registered for event: "${event}"`,
            );
            return;
        }

        console.log(
            `[EventBus] Found ${listeners.size} listener(s) for "${event}". Executing...`,
        );

        // 2. Track the execution of each individual listener
        let count = 1;
        listeners.forEach((listener) => {
            try {
                console.log(
                    `[EventBus] -> Calling listener ${count}/${listeners.size}`,
                );
                listener(payload);
                console.log(
                    `[EventBus] -> Listener ${count} completed successfully`,
                );
            } catch (error) {
                console.error(
                    `[EventBus] -> ❌ Listener ${count} threw an error:`,
                    error,
                );
            }
            count++;
        });
    }
}
