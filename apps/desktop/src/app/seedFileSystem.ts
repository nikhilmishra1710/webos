import type { Kernel } from "@nebula/kernel"
import { portfolio } from "@/data/portfolio"
import { writing } from "@/data/writing"

async function ensureDirectory(kernel: Kernel, path: string) {
  if (await kernel.fileSystem.exists(path)) return
  await kernel.fileSystem.mkdir(path)
}

async function ensureFile(kernel: Kernel, path: string, content: string) {
  if (!(await kernel.fileSystem.exists(path))) {
    await kernel.fileSystem.writeFile(path, content)
  }
  await kernel.fileSystem.setReadOnly(path, true)
}

export async function seedFileSystem(kernel: Kernel) {
  await ensureDirectory(kernel, "/projects")
  await ensureDirectory(kernel, "/notes")
  await ensureDirectory(kernel, "/notes/writing")
  await ensureDirectory(kernel, "/writing")

  await ensureFile(
    kernel,
    "/about.md",
    `# ${portfolio.name}\n${portfolio.bio}`,
  )
  await ensureFile(
    kernel,
    "/resume.pdf",
    "Open the Resume app to view or download the resume.",
  )
  // Ensure the resume file path matches portfolio.resume
  // const resumePath = portfolio.resume.replace("/webos/", "")
  await ensureFile(kernel, portfolio.resume, "Open the Resume app to view or download the resume.")
  await ensureFile(kernel, "/contact.txt", portfolio.email)
  await ensureFile(
    kernel,
    "/notes/readme.txt",
    "A place to jot down ideas. Open Notepad to start writing.",
  )

  for (const project of portfolio.projects) {
    await ensureFile(
      kernel,
      `/projects/${project.id}.md`,
      `# ${project.title}\n${project.description}\n${project.result}`,
    )
  }

  for (const piece of writing) {
    await ensureFile(kernel, `/writing/${piece.slug}.md`, piece.content)
  }
}
