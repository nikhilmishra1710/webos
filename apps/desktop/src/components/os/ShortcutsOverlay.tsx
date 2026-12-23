import { useEffect, useRef } from "react";
import { Keyboard, X } from "lucide-react";
import { modKeyLabel } from "@/lib/platform";

interface ShortcutsOverlayProps {
  open: boolean;
  onClose: () => void;
}

const shortcutGroups: {
  label: string;
  shortcuts: { keys: string[]; description: string }[];
}[] = [
  {
    label: "Navigation",
    shortcuts: [
      {
        keys: [modKeyLabel, "K"],
        description: "Open the command palette",
      },
      {
        keys: [modKeyLabel, "Space"],
        description: "Toggle the app launcher",
      },
      {
        keys: ["Alt", "Tab"],
        description: "Switch between open windows",
      },
      {
        keys: ["?"],
        description: "Show this shortcuts sheet",
      },
    ],
  },
  {
    label: "Desktop & windows",
    shortcuts: [
      {
        keys: ["Enter"],
        description: "Open the focused desktop icon",
      },
      {
        keys: ["Double-click"],
        description: "Open a desktop icon or file",
      },
      {
        keys: ["Double-click", "Title bar"],
        description: "Maximize or restore a window",
      },
      {
        keys: ["Esc"],
        description: "Close menus, dialogs, and overlays",
      },
    ],
  },
];

export function ShortcutsOverlay({ open, onClose }: ShortcutsOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="command-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="shortcuts-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        <header className="shortcuts-header">
          <div>
            <span className="shortcuts-kicker">
              <Keyboard size={14} /> REFERENCE / SHORTCUTS
            </span>
            <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="shortcuts-close"
            aria-label="Close keyboard shortcuts"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </header>
        <div className="shortcuts-list">
          {shortcutGroups.map((group) => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              {group.shortcuts.map((shortcut) => (
                <div className="shortcut-row" key={shortcut.description}>
                  <span>{shortcut.description}</span>
                  <span className="shortcut-keys">
                    {shortcut.keys.map((key) => (
                      <kbd key={key}>{key}</kbd>
                    ))}
                  </span>
                </div>
              ))}
            </section>
          ))}
        </div>
        <footer className="shortcuts-footer">
          <span>
            Press <kbd>?</kbd> anywhere outside a text field to reopen.
          </span>
          <button type="button" onClick={onClose}>
            Got it
          </button>
        </footer>
      </div>
    </div>
  );
}
