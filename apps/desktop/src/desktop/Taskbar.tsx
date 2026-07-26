import { useEffect, useState } from "react";
import { useWindows } from "./hooks";
import { TaskBarItem } from "./TaskBarItem";
import { WindowState } from "@nebula/kernel";

interface Props {
    startOpen: boolean;
    onToggleStart: () => void;
}

function Clock() {
    const [dateTime, setDateTime] = useState(new Date().toLocaleString());

    useEffect(() => {
        const timer = setInterval(() => {
            setDateTime(new Date().toLocaleString());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return <div className="text-sm text-white/70">{dateTime}</div>;
}

export function Taskbar({ startOpen, onToggleStart }: Props) {
    const windows = useWindows();

    return (
        <div className="absolute bottom-0 left-0 right-0 h-14 border-t border-white/10 bg-black/60 backdrop-blur-md">
            <div className="flex h-full items-center px-3 gap-3">
                <button
                    onClick={onToggleStart}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition"
                >
                    <span className="font-bold">N</span>
                </button>

                <div className="flex-1">
                    {windows.map((window) => (
                        <TaskBarItem
                            key={window.id}
                            windowId={window.id}
                            title={window.title}
                            focused={window.focused}
                            icon={window.icon}
                        />
                    ))}
                </div>

                <Clock />
            </div>
        </div>
    );
}
