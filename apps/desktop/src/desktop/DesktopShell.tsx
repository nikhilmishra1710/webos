import { useState } from 'react';
import { Kernel } from '@nebula/kernel';
import { Taskbar } from './Taskbar';
import { StartMenu } from './StartMenu';
import { WindowComponent } from "./Window";

interface Props {
    kernel: Kernel;
}

export function DesktopShell({ kernel }: Props) {
    const [startOpen, setStartOpen] = useState(false);
    const windows = kernel.windowManager.list();
    return (
        <main className='relative h-screen w-screen overflow-hidden bg-linear-to-br from-slate-900 via-slate-800 to-black text-white'>
            {/* Wallpaper */}
            <div className='absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,#3b82f6,transparent_40%)]' />

            <>
                {windows.map(window => (
                    <WindowComponent
                        key={window.id}
                        window={window}
                    />
                ))}
            </>
            {/* Desktop Area */}
            <div className='absolute inset-0 p-6'>
                {/* Icons will go here later */}
            </div>

            {/* Start Menu */}
            {startOpen && (
                <StartMenu
                    kernel={kernel}
                    onClose={() => setStartOpen(false)}
                />
            )}

            {/* Taskbar */}
            <Taskbar
                startOpen={startOpen}
                onToggleStart={() => setStartOpen(v => !v)}
            />
        </main>
    );
}