import { create } from "zustand";

export const BootState = {
    Loading: 0,
    InitializeKernel: 1,
    LoadFilesystem: 2,
    LoadPackages: 3,
    Login: 4,
    Desktop: 5,
} as const;

export const BootStateNames = [
    "Loading",
    "InitializeKernel",
    "LoadFilesystem",
    "LoadPackages",
    "Login",
    "Desktop",
] as const;

export type BootState = (typeof BootState)[keyof typeof BootState];

interface BootStore {
    state: BootState;
    setState: (state: BootState) => void;
}

export const useBootStore = create<BootStore>((set) => ({
    state: BootState.Loading,
    setState: (state) => set({ state }),
}));
