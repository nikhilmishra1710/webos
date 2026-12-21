'use client'

import { ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, GitBranch, Mail } from "lucide-react"
import { useKernel } from "@/app/providers/KernelProvider"
import { portfolio } from "@/data/portfolio"

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span>{children}</span>
      <span className="section-line" />
    </div>
  )
}

export function Welcome() {
  const kernel = useKernel()
  return (
    <div className="welcome-content">
      <div className="welcome-topline">
        <span>
          <span className="status-dot" /> SOFTWARE ENGINEERING
        </span>
        <span>INTRODUCTION / 001</span>
      </div>
      <div className="welcome-main">
        <div className="hello-label">
          <span className="hello-line" /> HELLO, WORLD <span className="hello-star">+</span>
        </div>
        <h1>
          Building systems<br />
          <span>that go</span><br />
          further<span className="accent-text">.</span>
        </h1>
        <p>
          Hey, I&apos;m <strong>{portfolio.name}</strong> — a{" "}
          {portfolio.role.toLowerCase()} focused on backend infrastructure and
          systems.
        </p>
        <div className="welcome-buttons">
          <button className="primary-button" onClick={() => kernel.runtime.launch("projects")}>
            Explore my work <ArrowRight size={16} />
          </button>
          <button className="secondary-button" onClick={() => kernel.runtime.launch("resume")}>
            <FileText size={15} /> Resume
          </button>
          <button className="secondary-button" onClick={() => kernel.runtime.launch("contact")}>
            <Mail size={15} /> Contact
          </button>
        </div>
      </div>
      <div className="welcome-bottom">
        <div>
          <span className="tiny-label">FOCUS</span>
          <strong>{portfolio.focus}</strong>
        </div>
        <div>
          <span className="tiny-label">EDUCATION</span>
          <strong>IIIT Nagpur · CSE</strong>
        </div>
        <button
          onClick={() => kernel.runtime.launch("explorer")}
          className="glass"
        >
          TAKE A LOOK AROUND <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="about-more">
        <SectionLabel>ABOUT ME</SectionLabel>
        <p>{portfolio.bio}</p>
        <div className="skills-grid">
          {Object.entries(portfolio.skills).map(([category, skills]) => (
            <div key={category}>
              <span className="tiny-label">{category}</span>
              <div className="tags">
                {skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="social-links">
          <a href={portfolio.github} target="_blank" rel="noreferrer">
            <GitBranch size={16} /> GitHub <ArrowUpRight size={13} />
          </a>
          <a href={portfolio.linkedin} target="_blank" rel="noreferrer">
            <BriefcaseBusiness size={16} /> LinkedIn <ArrowUpRight size={13} />
          </a>
          <a href={`mailto:${portfolio.email}`}>
            <Mail size={16} /> Email <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </div>
  )
}
