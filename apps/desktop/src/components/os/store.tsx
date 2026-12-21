import { create } from "zustand";

export type Settings = {
  theme: "dark" | "light";
  motion: boolean;
  wallpaper: "grid" | "plain";
  accent: "teal" | "blue";
  showByte: boolean;
  showDuck: boolean;
};

interface OSStore extends Settings {
  setSettings: (value: Partial<Settings>) => void;
}

export const useOSStore = create<OSStore>((set) => ({
  theme: "dark",
  motion: true,
  wallpaper: "grid",
  accent: "teal",
  showByte: true,
  showDuck: true,
  setSettings: (value) => set((s) => ({ ...s, ...value })),
}));
