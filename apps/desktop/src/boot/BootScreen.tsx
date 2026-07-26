import { BootState, BootStateNames } from "./bootStore";

interface Props {
    state: BootState;
}

export function BootScreen({ state }: Props) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-black text-white">
            <div className="text-center">
                <h1 className="text-4xl font-bold">NebulaOS</h1>
                <p className="mt-4">{BootStateNames[state]}...</p>
            </div>
        </main>
    );
}
