import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { status } from '../data'
import { projects } from '../data/projectsData'
import ProjectVisual from '../components/ProjectVisual'
import ProjectData from '../components/ProjectData'
import MagneticControl from '../components/ui/MagneticControl'

function prefetchProject(project) {
  import('../pages/ProjectDetailPage').catch(error => {
    console.error(`Unable to prefetch the ${project.title} case study.`, error)
  })
  if (project.coverImage) {
    const image = new Image()
    image.src = project.coverImage
  }
}

export default function WorkSection() {
  const prefetch = useCallback(project => () => prefetchProject(project), [])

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
                <h3>
                  <Link
                    className="project-title-link"
                    to={`/projects/${project.slug}/`}
                    viewTransition
                    onMouseEnter={prefetch(project)}
                    onFocus={prefetch(project)}
                    style={{ viewTransitionName: `project-${project.slug}` }}
                  >
                    {project.title}
                  </Link>
                </h3>
                <p className="project-description">{project.desc}</p>
                <div className="project-decision">
                  <span>ENGINEERING DECISION</span>
                  <p>{project.decision}</p>
                </div>
                <p className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</p>
                <div className="project-actions">
                  <ProjectData project={project} />
                  <MagneticControl>
                    <Link to={`/projects/${project.slug}/`} viewTransition onMouseEnter={prefetch(project)} onFocus={prefetch(project)}>
                      Case study <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </MagneticControl>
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
