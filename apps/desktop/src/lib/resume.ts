import { portfolio } from "@/data/portfolio"

export function downloadResume() {
  const a = document.createElement("a")
  a.href = portfolio.resume
  a.download = "Nikhil-Mishra-Resume.pdf"
  a.click()
}
