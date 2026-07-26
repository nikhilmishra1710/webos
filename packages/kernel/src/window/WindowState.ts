export const WindowState = {
    Normal: "normal",
    Minimized: "Minimized",
    Maximized: "Maximized",
} as const;

// Extract the type so you can still use `WindowState` as a type annotation
export type WindowState = (typeof WindowState)[keyof typeof WindowState];
