import { create } from "zustand";

interface AppState {
    booted: boolean;
    setBooted: (value: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
    booted: false,
    setBooted: (booted) => set({ booted }),
}));
