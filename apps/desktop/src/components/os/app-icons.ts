import {
  Activity,
  Blocks,
  Contact,
  Cpu,
  FileText,
  Folder,
  FolderKanban,
  Network,
  Settings,
  SquareTerminal,
  StickyNote,
  UserRound,
  WandSparkles,
} from "lucide-react";

export const appIcons: Record<string, typeof UserRound> = {
  welcome: UserRound,
  projects: FolderKanban,
  explorer: Folder,
  terminal: SquareTerminal,
  architecture: Blocks,
  resume: FileText,
  notepad: StickyNote,
  contact: Contact,
  settings: Settings,
  taskmanager: Activity,
  "request-flow": Network,
  bytecode: Cpu,
  playground: WandSparkles,
};

