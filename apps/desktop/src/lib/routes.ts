import { type AppId, apps, portfolio } from "@/data/portfolio";

const appPaths: Record<string, string> = {
  welcome: "/about",
  projects: "/projects",
  explorer: "/files",
  terminal: "/terminal",
  architecture: "/architecture",
  resume: "/resume",
  notepad: "/notepad",
  contact: "/contact",
  settings: "/settings",
  taskmanager: "/tasks",
  "request-flow": "/request-flow",
  bytecode: "/bytecode",
  playground: "/playground",
};

const pathAliases: Record<string, string> = {
  "/about": "welcome",
  "/welcome": "welcome",
  "/projects": "projects",
  "/files": "explorer",
  "/explorer": "explorer",
  "/terminal": "terminal",
  "/architecture": "architecture",
  "/resume": "resume",
  "/resume.pdf": "resume",
  "/notepad": "notepad",
  "/notes": "notepad",
  "/contact": "contact",
  "/settings": "settings",
  "/tasks": "taskmanager",
  "/taskmanager": "taskmanager",
  "/task-manager": "taskmanager",
  "/request-flow": "request-flow",
  "/requestflow": "request-flow",
  "/bytecode": "bytecode",
  "/bytecode-runner": "bytecode",
  "/playground": "playground",
  "/joys": "playground",
};

const queryAliases: Record<string, string> = {
  about: "welcome",
  files: "explorer",
  tasks: "taskmanager",
  "task-manager": "taskmanager",
  requestflow: "request-flow",
  joys: "playground",
};

const knownApps = new Set<string>(apps.map((app) => app.id));

function hasProject(id: string) {
  return portfolio.projects.some((project) => project.id === id);
}

function resolveAppId(candidate: string): AppId | null {
  const raw = candidate.trim();
  if (!raw) return null;

  const normalized = raw.toLowerCase();

  if (normalized.startsWith("project:")) {
    const projectId = raw.slice("project:".length);
    return hasProject(projectId) ? `project:${projectId}` : null;
  }

  const mapped = queryAliases[normalized] ?? normalized;
  return knownApps.has(mapped) ? (mapped as AppId) : null;
}

function parseHashPath(rawHash: string): AppId | null {
  const hash = rawHash.replace(/^#/, "");
  if (!hash) return null;

  const path = hash.split("?")[0];
  if (!path || path === "/") return null;

  let parts: string[];
  try {
    parts = path
      .split("/")
      .filter(Boolean)
      .map((part) => decodeURIComponent(part));
  } catch {
    return null;
  }

  if (!parts.length) return null;

  if (parts[0].toLowerCase() === "app" && parts[1]) {
    return resolveAppId(parts[1]);
  }

  if (parts[0].toLowerCase() === "projects" && parts[1]) {
    const projectId = parts[1];
    return hasProject(projectId) ? `project:${projectId}` : null;
  }

  const key = `/${parts.join("/").toLowerCase()}`;
  return pathAliases[key] ? resolveAppId(pathAliases[key]) : null;
}

export function appIdToPath(id: string): string | null {
  if (id.startsWith("project:")) {
    const projectId = id.slice("project:".length);
    return hasProject(projectId)
      ? `/projects/${encodeURIComponent(projectId)}`
      : null;
  }

  return appPaths[id] ?? null;
}

export function appIdToHash(id: string | null | undefined): string {
  if (!id) return "#/";
  const path = appIdToPath(id);
  return path ? `#${path}` : "#/";
}

export function routeFromLocation(
  location: Pick<Location, "hash" | "search"> = window.location,
): AppId | null {
  const hashRoute = parseHashPath(location.hash);
  if (hashRoute) return hashRoute;

  const params = new URLSearchParams(location.search);
  const appParam = params.get("app");
  if (appParam) {
    const appRoute = resolveAppId(appParam);
    if (appRoute) return appRoute;
  }

  const projectParam = params.get("project");
  if (projectParam) {
    const projectRoute = resolveAppId(`project:${projectParam}`);
    if (projectRoute) return projectRoute;
  }

  return null;
}
