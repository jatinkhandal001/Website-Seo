import { useRef } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { projects, status } from '../data'
import ProjectVisual from './ProjectVisual'
import MagneticControl from './MagneticControl'

function ProjectData({ project }) {
  const flipRef = useRef(null)

  const captureLayout = event => {
    const panel = event.currentTarget.closest('.project-panel')
    import('gsap').then(({ gsap }) => {
      import('gsap/Flip').then(({ Flip }) => {
        gsap.registerPlugin(Flip)
        flipRef.current = { gsap, Flip, state: Flip.getState(panel) }
      })
    })
  }

  const handleToggle = () => {
    const flip = flipRef.current
    if (!flip) return
    flipRef.current = null
    requestAnimationFrame(() => {
      flip.Flip.from(flip.state, {
        duration: 0.65,
        ease: 'expo.inOut',
        nested: true,
        onComplete: () => import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          flip.gsap.registerPlugin(ScrollTrigger)
          ScrollTrigger.refresh()
        }),
      })
    })
  }

  return (
    <details className="project-data" onToggle={handleToggle}>
      <summary onClick={captureLayout}>Inspect the data flow</summary>
      <div className="project-data-content">
        <p className="project-data-file">{project.visual.file}</p>
        {project.visual.code
          ? <pre><code>{project.visual.code}</code></pre>
          : <ol>{project.visual.rows.map(([stage, detail]) => <li key={stage}><span>{stage}</span><b>{detail}</b></li>)}</ol>}
      </div>
    </details>
  )
}

export default function Work() {
  return (
    <section id="work" className="projects-section" aria-labelledby="work-heading" data-reveal>
      <header className="projects-heading">
        <div>
          <p className="section-index"><span>02</span> SELECTED SYSTEMS</p>
          <h2 id="work-heading">Made to<br /><em>make sense.</em></h2>
        </div>
        <p>Four practical builds, each with a different problem to solve. Follow the line from input to outcome.</p>
      </header>
      <div className="project-window">
        <div className="project-track">
          {projects.map((project, index) => (
            <article className={`project-panel project-panel--${project.id}`} id={`project-${project.id}`} key={project.id}>
              <div className="project-copy">
                <p className="project-overline">
                  <span>{String(index + 1).padStart(2, '0')} / 04</span>
                  <span className={`project-status project-status--${project.status}`}>{status[project.status].label}</span>
                </p>
                <h3>{project.title}</h3>
                <p className="project-description">{project.desc}</p>
                <div className="project-decision">
                  <span>ENGINEERING DECISION</span>
                  <p>{project.decision}</p>
                </div>
                <p className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</p>
                <div className="project-actions">
                  <ProjectData project={project} />
                  {project.repo && <MagneticControl><a href={project.repo} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={14} aria-hidden="true" /></a></MagneticControl>}
                  {project.demo && <MagneticControl><a href={project.demo} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={14} aria-hidden="true" /></a></MagneticControl>}
                </div>
              </div>
              <ProjectVisual id={project.id} />
              <span className="project-panel-mark" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </article>
          ))}
        </div>
      </div>
      <div className="projects-annotation">
        <p><ArrowDownRight size={16} aria-hidden="true" /> Scroll to move through the collection</p>
        <p>01 — 04 <span>·</span> PRACTICAL SOFTWARE</p>
      </div>
    </section>
  )
}
