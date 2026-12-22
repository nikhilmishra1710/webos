import type { Kernel } from "@nebula/kernel"
import { portfolio } from "@/data/portfolio"

async function writeFile(
  kernel: Kernel,
  path: string,
  content: string,
) {
  await kernel.fileSystem.touch(path)
  await kernel.fileSystem.writeFile(path, content)
}

export async function seedFileSystem(kernel: Kernel) {
  if ((await kernel.fileSystem.list("/")).length > 0) return

  await kernel.fileSystem.mkdir("/projects")
  await kernel.fileSystem.mkdir("/notes")

  await writeFile(
    kernel,
    "/about.md",
    `# ${portfolio.name}\n${portfolio.bio}`,
  )
  await writeFile(
    kernel,
    "/resume.pdf",
    "Open the Resume app to view or download the resume.",
  )
  await writeFile(kernel, "/contact.txt", portfolio.email)
  await writeFile(
    kernel,
    "/notes/readme.txt",
    "A place to jot down ideas. Open Notepad to start writing.",
  )

  for (const project of portfolio.projects) {
    await writeFile(
      kernel,
      `/projects/${project.id}.md`,
      `# ${project.title}\n${project.description}\n${project.result}`,
    )
  }
}
