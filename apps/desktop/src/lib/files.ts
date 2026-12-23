import {
  FileType,
  type DirectoryEntry,
  type Kernel,
} from "@nebula/kernel";
import { portfolio } from "@/data/portfolio";

export interface OpenableFile {
  name: string;
  path: string;
  appId: string;
}

export function appForFilePath(path: string): string | null {
  if (path === "/about.md") return "welcome";
  if (path === "/resume.pdf") return "resume";
  if (path === "/contact.txt") return "contact";
  if (path === "/notes/readme.txt") return "notepad";

  if (path.startsWith("/projects/") && path.endsWith(".md")) {
    const id = path.slice("/projects/".length, -".md".length);
    return portfolio.projects.some((project) => project.id === id)
      ? `project:${id}`
      : null;
  }

  return null;
}

export async function listOpenableFiles(kernel: Kernel): Promise<OpenableFile[]> {
  const files: OpenableFile[] = [];

  const walk = async (path: string) => {
    let entries: readonly DirectoryEntry[];
    try {
      entries = await kernel.fileSystem.list(path);
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.type === FileType.Directory) {
        await walk(entry.path);
        continue;
      }

      const appId = appForFilePath(entry.path);
      if (appId) {
        files.push({ name: entry.name, path: entry.path, appId });
      }
    }
  };

  await walk("/");
  return files.sort((a, b) => a.path.localeCompare(b.path));
}
