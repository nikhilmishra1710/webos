export interface Service {
    readonly name: string;

    initialize(): Promise<void>;
}
