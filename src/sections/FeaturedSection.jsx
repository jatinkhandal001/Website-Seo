import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { status } from '../data'
import { projects } from '../data/projectsData'
import ProjectVisual from '../components/ProjectVisual'
import MagneticControl from '../components/ui/MagneticControl'
import GlassCard from '../components/ui/GlassCard'

function FeaturedProject({ project, index }) {
  return (
    <article
      className={`project-panel project-panel--${project.id}`}
      id={`featured-${project.id}`}
      key={project.id}
    >
      <GlassCard className="project-card">
        <div className="project-card-content">
          <p className="project-overline">
            <span>{String(index + 1).padStart(2, '0')} / 05</span>
            <span className={`project-status project-status--${project.status}`}>{status[project.status].label}</span>
          </p>
          <h3>
            <Link
              className="project-title-link magnetic-button"
              to={`/projects/${project.slug}/`}
              viewTransition
              onMouseEnter={() => import('../pages/ProjectDetailPage').catch(() => {})}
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
            <MagneticControl>
              <Link to={`/projects/${project.slug}/`} viewTransition onMouseEnter={() => import('../pages/ProjectDetailPage').catch(() => {})}>
                Case study <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </MagneticControl>
            {project.repo && (
              <MagneticControl>
                <a href={project.repo} target="_blank" rel="noopener noreferrer">
                  Source code <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </MagneticControl>
            )}
            {project.demo && (
              <MagneticControl>
                <a href={project.demo} target="_blank" rel="noopener noreferrer">
                  Live demo <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </MagneticControl>
            )}
          </div>
        </div>
      </GlassCard>
      <ProjectVisual id={project.id} />
      <span className="project-panel-mark" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
    </article>
  )
}

export default function FeaturedSection() {
  const featured = projects.find(project => project.id === 'bioinformatics')

  return (
    <section id="featured" className="featured-section" aria-labelledby="featured-heading">
      <header className="featured-heading">
        <h2 id="featured-heading">Featured Project</h2>
        <p>Bioinformatics Data Platform</p>
      </header>
      <div className="project-window">
        {featured && <FeaturedProject project={featured} index={4} />}
      </div>
      <div className="projects-annotation">
        <p><ArrowDownRight size={16} aria-hidden="true" /> Scroll to explore more</p>
        <p>01 — 05 · PRACTICAL SOFTWARE</p>
      </div>
    </section>
  )
}