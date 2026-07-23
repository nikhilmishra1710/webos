import React from 'react'
import { useKernel } from '../app/providers';
import type { Window } from '@nebula/kernel/src/window/Window';
import WindowFrame from './WindowFrame';

interface WindowHostProps {
    window: Window
}

export function WindowHost({ window }: WindowHostProps) {
    const kernel = useKernel();
    console.log(window.processId)
    const process = kernel.processManager.get(window.processId);
    console.log(process);
    if (!process) return;
    const app = kernel.applications.get(process.applicationId);
    console.log(app);
    if (!app) return;
    return (
        <WindowFrame window={window}>
            <app.component />
        </WindowFrame>
    )
}