import { Kernel } from "@nebula/kernel"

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
} from "lucide-react"

import { CalculatorApp } from "./calculator"
import { FileSystemInspector } from "./fileSystemInspector"
import { TaskManager } from "./taskManager"
import { Welcome } from "@/components/apps/welcome"
import { Projects } from "@/components/apps/projects"
import { ProjectDetail } from "@/components/apps/project-detail"
import { Resume } from "@/components/apps/resume"
import { Terminal } from "@/components/apps/terminal"
import { Explorer } from "@/components/apps/explorer"
import { Notepad } from "@/components/apps/notepad"
import { SettingsApp } from "@/components/apps/settings"
import { ContactApp } from "@/components/apps/contact"
import { Architecture } from "@/components/apps/architecture"
import { RequestFlow } from "@/components/apps/request-flow"
import { BytecodeRunner } from "@/components/apps/bytecode-runner"
import { Playground } from "@/components/apps/playground"
import { portfolio } from "@/data/portfolio"

const appIcons: Record<string, typeof UserRound> = {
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
}

export function registerApplications(kernel: Kernel) {
  kernel.registerApplication({
    id: "welcome",
    name: "About me",
    version: "1.0.0",
    component: Welcome,
    icon: appIcons.welcome,
  })

  kernel.registerApplication({
    id: "projects",
    name: "Projects",
    version: "1.0.0",
    component: Projects,
    icon: appIcons.projects,
  })

  kernel.registerApplication({
    id: "explorer",
    name: "Files",
    version: "1.0.0",
    component: Explorer,
    icon: appIcons.explorer,
  })

  kernel.registerApplication({
    id: "terminal",
    name: "Terminal",
    version: "1.0.0",
    component: Terminal,
    icon: appIcons.terminal,
  })

  kernel.registerApplication({
    id: "architecture",
    name: "Architecture",
    version: "1.0.0",
    component: Architecture,
    icon: appIcons.architecture,
  })

  kernel.registerApplication({
    id: "resume",
    name: "Resume",
    version: "1.0.0",
    component: Resume,
    icon: appIcons.resume,
  })

  kernel.registerApplication({
    id: "notepad",
    name: "Notepad",
    version: "1.0.0",
    component: Notepad,
    icon: appIcons.notepad,
  })

  kernel.registerApplication({
    id: "contact",
    name: "Contact",
    version: "1.0.0",
    component: ContactApp,
    icon: appIcons.contact,
  })

  kernel.registerApplication({
    id: "settings",
    name: "Settings",
    version: "1.0.0",
    component: SettingsApp,
    icon: appIcons.settings,
  })

  kernel.registerApplication({
    id: "taskmanager",
    name: "Task Manager",
    version: "1.0.0",
    component: TaskManager,
    icon: appIcons.taskmanager,
  })

  kernel.registerApplication({
    id: "request-flow",
    name: "Request Flow",
    version: "1.0.0",
    component: RequestFlow,
    icon: appIcons["request-flow"],
  })

  kernel.registerApplication({
    id: "bytecode",
    name: "Bytecode Runner",
    version: "1.0.0",
    component: BytecodeRunner,
    icon: appIcons.bytecode,
  })

  kernel.registerApplication({
    id: "playground",
    name: "Little Joys",
    version: "1.0.0",
    component: Playground,
    icon: appIcons.playground,
  })

  kernel.registerApplication({
    id: "calculator",
    name: "Calculator",
    version: "1.0.0",
    component: CalculatorApp,
    icon: appIcons.welcome,
  })

  kernel.registerApplication({
    id: "fileSystem",
    name: "File System",
    version: "1.0.0",
    component: FileSystemInspector,
    icon: appIcons.explorer,
  })

  // Register each project as its own app so project: IDs resolve
  portfolio.projects.forEach((p) => {
    kernel.registerApplication({
      id: `project:${p.id}` as any,
      name: p.title,
      version: "1.0.0",
      component: () => <ProjectDetail id={p.id} />,
      icon: appIcons.projects,
    })
  })
}
