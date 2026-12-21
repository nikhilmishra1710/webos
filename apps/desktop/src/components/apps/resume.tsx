'use client'

import { ArrowDownToLine, Mail, Printer } from "lucide-react"
import { useState } from "react"
import { downloadResume } from "@/lib/resume"
import { portfolio } from "@/data/portfolio"

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{children}</span>
      <span className="section-line" />
    </div>
  )
}

export function Resume() {
  const [zoom, setZoom] = useState(100)
  return (
    <div className="resume-app">
      <div className="resume-toolbar">
        <span>RESUME / PREVIEW</span>
        <div>
          <button
            onClick={() => setZoom(Math.max(75, zoom - 10))}
            aria-label="Zoom out"
          >
            −
          </button>
          <span>{zoom}%</span>
          <button
            onClick={() => setZoom(Math.min(130, zoom + 10))}
            aria-label="Zoom in"
          >
            +
          </button>
          <button onClick={() => window.print()} aria-label="Print resume">
            <Printer size={16} />
          </button>
          <button onClick={downloadResume} aria-label="Download resume">
            <ArrowDownToLine size={16} />
          </button>
        </div>
      </div>
      <article
        className="resume-sheet"
        style={{ fontSize: `${zoom}%` }}
      >
        <span className="eyebrow">CURRICULUM VITAE</span>
        <h2>{portfolio.name}</h2>
        <p className="resume-role">{portfolio.role}</p>
        <p>{portfolio.email}</p>
        <SectionLabel>PROFILE</SectionLabel>
        <p>{portfolio.bio}</p>
        <SectionLabel>EXPERIENCE</SectionLabel>
        {portfolio.experience.map((e) => (
          <div className="resume-job" key={e.role}>
            <div>
              <strong>{e.role}</strong>
              <span>{e.period}</span>
            </div>
            <p>
              {e.company} — {e.description}
            </p>
          </div>
        ))}
        <SectionLabel>EDUCATION</SectionLabel>
        <div className="resume-job">
          <div>
            <strong>{portfolio.education.institution}</strong>
            <span>{portfolio.education.period}</span>
          </div>
          <p>
            {portfolio.education.degree} · {portfolio.education.detail}
          </p>
        </div>
        <SectionLabel>SKILLS</SectionLabel>
        {Object.entries(portfolio.skills).map(([k, v]) => (
          <p key={k}>
            <strong>{k}:</strong> {v.join(" · ")}
          </p>
        ))}
        <a href={portfolio.email}><Mail size={16} /> {portfolio.email}</a>
      </article>
    </div>
  )
}
