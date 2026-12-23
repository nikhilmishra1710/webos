import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowDownToLine,
  Eye,
  EyeOff,
  FileText,
  Keyboard,
  LayoutGrid,
  Moon,
  NotebookPen,
  Palette,
  RotateCcw,
  Search,
  Sun,
} from "lucide-react";
import { type AppId, apps, portfolio } from "@/data/portfolio";
import { writing } from "@/data/writing";
import { useKernel } from "@/app/providers/KernelProvider";
import { downloadResume } from "@/lib/resume";
import { listOpenableFiles, type OpenableFile } from "@/lib/files";
import { AppIcon } from "./app-icon";
import { useOSStore } from "./store";

interface CommandPaletteProps {
  onClose: () => void;
  onOpenShortcuts: () => void;
}

type CommandGroup = "Applications" | "Projects" | "Writing" | "Files" | "Actions";

interface Command {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle: string;
  keywords?: string;
  icon: ReactNode;
  run: () => void;
}

const groupOrder: CommandGroup[] = [
  "Applications",
  "Projects",
  "Writing",
  "Files",
  "Actions",
];

export function CommandPalette({
  onClose,
  onOpenShortcuts,
}: CommandPaletteProps) {
  const kernel = useKernel();
  const uiSettings = useOSStore((state) => state);
  const setUI = useOSStore((state) => state.setSettings);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [files, setFiles] = useState<OpenableFile[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();

    return () => {
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void listOpenableFiles(kernel).then((result) => {
      if (!cancelled) setFiles(result);
    });

    return () => {
      cancelled = true;
    };
  }, [kernel]);

  const commands = useMemo<Command[]>(() => {
    const items: Command[] = [];

    for (const app of apps) {
      items.push({
        id: `app:${app.id}`,
        group: "Applications",
        title: app.label,
        subtitle: app.description,
        keywords: app.id,
        icon: <AppIcon id={app.id} size={19} />,
        run: () => kernel.runtime.launch(app.id),
      });
    }

    for (const project of portfolio.projects) {
      items.push({
        id: `project:${project.id}`,
        group: "Projects",
        title: project.title,
        subtitle: `${project.category} · ${project.metric}`,
        keywords: `${project.id} ${project.description} ${project.tags.join(" ")}`,
        icon: <AppIcon id={`project:${project.id}`} size={19} />,
        run: () => kernel.runtime.launch(`project:${project.id}` as AppId),
      });
    }

    for (const piece of writing) {
      items.push({
        id: `writing:${piece.slug}`,
        group: "Writing",
        title: piece.title,
        subtitle: `${piece.date} · ${piece.readingTime}`,
        keywords: `${piece.slug} ${piece.subtitle} ${piece.tags.join(" ")}`,
        icon: <NotebookPen size={19} />,
        run: () => kernel.runtime.launch(`writing:${piece.slug}`),
      });
    }

    for (const file of files) {
      items.push({
        id: `file:${file.path}`,
        group: "Files",
        title: file.path,
        subtitle: "Open in its default app",
        keywords: file.name,
        icon: <FileText size={19} />,
        run: () =>
          kernel.runtime.launch(
            file.appId as AppId,
            file.args ? { args: file.args } : undefined,
          ),
      });
    }

    items.push(
      {
        id: "action:theme",
        group: "Actions",
        title: `Switch to ${uiSettings.theme === "dark" ? "light" : "dark"} theme`,
        subtitle: "Appearance · Theme",
        keywords: "color mode dark light appearance",
        icon:
          uiSettings.theme === "dark" ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          ),
        run: () =>
          setUI({
            theme: uiSettings.theme === "dark" ? "light" : "dark",
          }),
      },
      {
        id: "action:accent",
        group: "Actions",
        title: `Use ${uiSettings.accent === "teal" ? "blue" : "teal"} accent`,
        subtitle: "Appearance · Accent color",
        keywords: "color accent teal blue appearance",
        icon: <Palette size={19} />,
        run: () =>
          setUI({
            accent: uiSettings.accent === "teal" ? "blue" : "teal",
          }),
      },
      {
        id: "action:wallpaper",
        group: "Actions",
        title: `Use ${uiSettings.wallpaper === "grid" ? "plain" : "grid"} wallpaper`,
        subtitle: "Appearance · Wallpaper",
        keywords: "background wallpaper grid plain appearance",
        icon: <LayoutGrid size={19} />,
        run: () =>
          setUI({
            wallpaper: uiSettings.wallpaper === "grid" ? "plain" : "grid",
          }),
      },
      {
        id: "action:motion",
        group: "Actions",
        title: uiSettings.motion ? "Reduce motion" : "Enable animations",
        subtitle: "Accessibility · Motion",
        keywords: "motion animation accessibility reduce",
        icon: <Activity size={19} />,
        run: () => setUI({ motion: !uiSettings.motion }),
      },
      {
        id: "action:byte",
        group: "Actions",
        title: uiSettings.showByte ? "Hide Byte" : "Show Byte",
        subtitle: "Desktop companions",
        keywords: "companion byte cursor visibility hide show",
        icon: uiSettings.showByte ? <Eye size={19} /> : <EyeOff size={19} />,
        run: () => setUI({ showByte: !uiSettings.showByte }),
      },
      {
        id: "action:duck",
        group: "Actions",
        title: uiSettings.showDuck ? "Hide Duck" : "Show Duck",
        subtitle: "Desktop companions",
        keywords: "companion duck visibility hide show",
        icon: uiSettings.showDuck ? <Eye size={19} /> : <EyeOff size={19} />,
        run: () => setUI({ showDuck: !uiSettings.showDuck }),
      },
      {
        id: "action:reset-workspace",
        group: "Actions",
        title: "Reset workspace",
        subtitle: "Close all windows and clear the saved session",
        keywords: "reset workspace session windows close clear",
        icon: <RotateCcw size={19} />,
        run: () => kernel.resetWorkspace(),
      },
      {
        id: "action:resume",
        group: "Actions",
        title: "Download resume",
        subtitle: "PDF · nikhil-mishra-resume.pdf",
        keywords: "cv pdf download resume",
        icon: <ArrowDownToLine size={19} />,
        run: downloadResume,
      },
      {
        id: "action:shortcuts",
        group: "Actions",
        title: "Keyboard shortcuts",
        subtitle: "View all shortcuts",
        keywords: "help keys shortcuts keyboard",
        icon: <Keyboard size={19} />,
        run: onOpenShortcuts,
      },
    );

    return items;
  }, [files, kernel, onOpenShortcuts, setUI, uiSettings]);

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return commands;

    return commands.filter((command) => {
      const haystack =
        `${command.title} ${command.subtitle} ${command.group} ${command.keywords ?? ""}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [commands, query]);

  const safeSelected = Math.min(selected, Math.max(filtered.length - 1, 0));

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>(
      `[data-command-index="${safeSelected}"]`,
    );
    active?.scrollIntoView({ block: "nearest" });
  }, [safeSelected, filtered]);

  const execute = (command: Command) => {
    onClose();
    command.run();
  };

  const indexed = filtered.map((command, index) => ({ command, index }));

  return (
    <div
      className="command-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <label className="command-search">
          <Search size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                event.preventDefault();
                inputRef.current?.focus();
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                setSelected((current) =>
                  Math.min(current + 1, Math.max(filtered.length - 1, 0)),
                );
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setSelected((current) => Math.max(current - 1, 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                const command = filtered[safeSelected];
                if (command) execute(command);
              } else if (event.key === "Escape") {
                event.preventDefault();
                onClose();
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={
              filtered[safeSelected]
                ? `command-option-${safeSelected}`
                : undefined
            }
            placeholder="Search apps, projects, files, or actions..."
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>ESC</kbd>
        </label>
        <div
          className="command-results"
          id="command-results"
          role="listbox"
          aria-label="Commands"
          ref={listRef}
        >
          {filtered.length === 0 ? (
            <div className="command-empty">
              No matches for “{query.trim()}”.
              <span>Try an app, project, file, or action name.</span>
            </div>
          ) : (
            groupOrder.map((group) => {
              const groupItems = indexed.filter(
                ({ command }) => command.group === group,
              );
              if (!groupItems.length) return null;

              return (
                <Fragment key={group}>
                  <div className="command-group-label">{group}</div>
                  {groupItems.map(({ command, index }) => {
                    const isSelected = index === safeSelected;

                    return (
                      <button
                        key={command.id}
                        id={`command-option-${index}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-command-index={index}
                        className={`command-item ${isSelected ? "is-selected" : ""}`}
                        onMouseEnter={() => setSelected(index)}
                        onClick={() => execute(command)}
                        tabIndex={-1}
                      >
                        <span className="command-item-icon">{command.icon}</span>
                        <span className="command-item-copy">
                          <strong>{command.title}</strong>
                          <small>{command.subtitle}</small>
                        </span>
                        {isSelected && <kbd>↵</kbd>}
                      </button>
                    );
                  })}
                </Fragment>
              );
            })
          )}
        </div>
        <div className="command-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>↵</kbd> Open
          </span>
          <span>
            <kbd>esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
