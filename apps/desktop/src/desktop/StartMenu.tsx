import { useKernel } from "../app/providers";

interface Props {
    onClose: () => void;
}

export function StartMenu({ onClose }: Props) {
    const kernel = useKernel();
    const applications = kernel.applications.list();
    console.log("applications", applications);
    return (
        <div className="absolute bottom-16 left-3 w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-4 backdrop-blur-xl shadow-2xl">
            <div className="mb-4">
                <h2 className="text-lg font-semibold">Applications</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {applications.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => {
                            const result = kernel.runtime.launch(app.id);
                            console.log(result.processId);
                            onClose();
                        }}
                        className="flex flex-col items-center justify-center rounded-xl bg-white/5 p-4 hover:bg-white/10 transition"
                    >
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                            {app.icon ? <app.icon /> : <span>◻</span>}
                        </div>

                        <span className="text-sm font-medium">{app.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
