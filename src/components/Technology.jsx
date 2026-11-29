import { useState } from 'react'
import { projects, skills } from '../data'
import TechUniverse from './TechUniverse'
import { Section } from './ui'

export default function Technology() {
  const [active, setActive] = useState(0)
  const selected = skills[active]
  const usedProjects = selected.used.map(id => projects.find(project => project.id === id)?.title).filter(Boolean)

  return (
    <Section id="stack" title="Technology" className="technology-section">
      <div className="technology-intro">
        <p className="section-index"><span>03</span> THE TOOLKIT</p>
        <p>Tools are useful in context. Explore the pieces I use to turn a product idea into a working system.</p>
      </div>
      <div className="tech-layout">
        <div className="tech-console">
          <div className="tech-console-heading"><span>CAPABILITY MAP</span><span>6 DOMAINS</span></div>
          <div className="tech-categories" role="group" aria-label="Technology categories">
            {skills.map((item, index) => (
              <button
                type="button"
                key={item.cat}
                className={index === active ? 'active' : ''}
                aria-pressed={index === active}
                aria-controls="tech-detail"
                onClick={() => setActive(index)}
              >
                <span>{item.n}</span>{item.cat}<i aria-hidden="true">↗</i>
              </button>
            ))}
          </div>
          <article className="tech-detail" id="tech-detail" aria-live="polite">
            <p className="tech-index">{selected.n} <span>/</span> {selected.cat}</p>
            <h3>{selected.title}</h3>
            <p className="tech-description">{selected.desc}</p>
            <div className="tech-nodes">
              {selected.tags.map(tag => <span key={tag}>{tag}</span>)}
            </div>
            <p className="tech-used"><span>IN PRACTICE</span>{usedProjects.length ? usedProjects.join(' · ') : 'Everyday development'}</p>
          </article>
        </div>
        <div className="tech-stage">
          <TechUniverse active={active} onSelect={setActive} />
        </div>
      </div>
    </Section>
  )
}
