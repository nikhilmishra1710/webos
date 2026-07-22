import { useState } from 'react';
import { Kernel } from '@nebula/kernel';
import { Taskbar } from './Taskbar';
import { StartMenu } from './StartMenu';

interface Props {
    kernel: Kernel;
}

export function DesktopShell({ kernel }: Props) {
    const [startOpen, setStartOpen] = useState(false);

    return (
        <main className='relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white'>
            {/* Wallpaper */}
            <div className='absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,_#3b82f6,_transparent_40%)]' />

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