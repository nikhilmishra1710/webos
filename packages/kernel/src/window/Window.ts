import { WindowState } from "./WindowState";

export interface Window {
    id: string;
    processId: number;
    title: string;
    x: number;
    y: number;
    width: number;
    height: number;
    focused: boolean;
    state: WindowState;
    zIndex: number;
}
