import { BootState, BootStateNames } from "./bootStore";
import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";

const bootMessages = [
  "WARMING UP THE CACHE",
  "NEGOTIATING WITH THE LOAD BALANCER",
  "ASKING THE DATABASE NICELY",
];

interface Props {
    state: BootState;
}

export function BootScreen({ state }: Props) {
    const [bootMessage, setBootMessage] = useState(0);
    const [dots, setDots] = useState("");

    useEffect(() => {
        const msgInterval = setInterval(() =>
            setBootMessage((i) => Math.min(i + 1, bootMessages.length - 1)),
        900);
        const dotInterval = setInterval(() => {
            setDots((d) => (d.length >= 3 ? "" : d + "."));
        }, 500);
        return () => {
            clearInterval(msgInterval);
            clearInterval(dotInterval);
        };
    }, []);

    return (
        <main className="flex min-h-screen items-center justify-center bg-black text-white">
            <div className="text-center">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <span className="brand-mark">
                        <Code2 size={23} />
                    </span>
                    <h1 className="text-4xl font-bold tracking-tighter">
                        PORTFOLIO<span className="accent-text">.OS</span>
                    </h1>
                </div>
                <div className="mt-8 text-sm font-mono tracking-widest text-slate-400">
                    {bootMessages[bootMessage]}<span className="animate-pulse">{dots}</span>
                </div>
                <div className="mt-6 w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-accent-400 animate-pulse w-full" />
                </div>
                <p className="mt-4 text-xs text-slate-500 font-mono">
                    {BootStateNames[state]}...
                </p>
            </div>
        </main>
    );
}
