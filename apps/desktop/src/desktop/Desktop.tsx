import { Kernel } from '@nebula/kernel';
import { DesktopShell } from './DesktopShell';

interface DesktopProps {
    kernel: Kernel;
}

export function Desktop({ kernel }: DesktopProps) {
    return <DesktopShell kernel={kernel} />;
}