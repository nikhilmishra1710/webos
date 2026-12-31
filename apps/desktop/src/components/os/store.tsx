import { create } from "zustand";
import { persist } from "zustand/middleware";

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

const initialTheme = (): "dark" | "light" => {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
};

export const useOSStore = create<OSStore>()(
  persist(
    (set) => ({
      theme: initialTheme(),
      motion: true,
      wallpaper: "grid",
      accent: "teal",
      showByte: true,
      showDuck: true,
      setSettings: (value) => set((s) => ({ ...s, ...value })),
    }),
    {
      name: "portfolio-os-settings",
      version: 1,
      partialize: (state): Settings => ({
        theme: state.theme,
        motion: state.motion,
        wallpaper: state.wallpaper,
        accent: state.accent,
        showByte: state.showByte,
        showDuck: state.showDuck,
      }),
    },
  ),
);