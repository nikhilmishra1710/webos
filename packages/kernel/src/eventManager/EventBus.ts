type EventHandler<T> = (payload: T) => void;

export class EventBus {
    private handlers = new Map<string, Set<EventHandler<any>>>();

    subscribe<T>(event: string, handler: EventHandler<T>): () => void {
        let listeners = this.handlers.get(event);

        if (!listeners) {
            listeners = new Set();
            this.handlers.set(event, listeners);
        }

        listeners.add(handler);

        return () => listeners!.delete(handler);
    }

    publish<T>(event: string, payload: T) {
        const listeners = this.handlers.get(event);

        if (!listeners || listeners.size === 0) {
            return;
        }

        listeners.forEach((listener) => {
            try {
                listener(payload);
            } catch (error) {
                console.error(`[EventBus] Listener for "${event}" threw:`, error);
            }
        });
    }
}