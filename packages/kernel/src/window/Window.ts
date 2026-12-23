import { WindowState } from "./WindowState";

export interface WindowRestoreDetails {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Window {
    id: string;
    processId: number;
    title: string;
    applicationId?: string;
    x: number;
    y: number;
    width: number;
    height: number;
    focused: boolean;
    state: WindowState;
    zIndex: number;
    icon?: React.ComponentType;
    restore: WindowRestoreDetails;
    minimizedFrom?: WindowState;
}
