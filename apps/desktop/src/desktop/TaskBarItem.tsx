import React, { useState } from "react";
import { useKernel } from "../app/providers";

interface TaskbarItemProps {
    windowId: string;
    title: string;
    focused: boolean;
    icon?: React.ComponentType;
}

export function TaskBarItem({
    windowId,
    title,
    focused,
    icon: Icon,
}: TaskbarItemProps) {
    const [visible, setVisible] = useState(false);
    const kernel = useKernel();
    const hoverEffect = (state: boolean) => {
        setVisible(state);
    };
    return (
        <button
            className={`cursor-pointer relative ${focused ? "bg-amber-300" : ""}`}
            onMouseEnter={() => hoverEffect(true)}
            onMouseLeave={() => hoverEffect(false)}
            onMouseDown={() => kernel.windowManager.toggleMinimise(windowId)}
        >
            <div className="flex-col">
                <div>{Icon ? <Icon /> : <span>◻</span>}</div>
                <div className={visible ? `absolute top-0 left-0` : `hidden`}>
                    {title}
                </div>
            </div>
        </button>
    );
}
