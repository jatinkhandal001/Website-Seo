import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { getProjectBySlug } from '../data/projectsData'
import ProjectVisual from '../components/ProjectVisual'
import { applyPageMetadata, getPageMetadata } from '../seo'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const project = getProjectBySlug(slug)

  useEffect(() => {
    const pathname = project ? `/projects/${project.slug}/` : window.location.pathname
    return applyPageMetadata(getPageMetadata(pathname, window.location.origin))
  }, [project])

  if (!project) {
    return (
      <section className="project-detail page-not-found">
        <p className="section-index"><span>404</span> CASE STUDY NOT FOUND</p>
        <h1>This project isn’t in the collection.</h1>
        <Link to="/#work" viewTransition><ArrowLeft size={16} aria-hidden="true" /> Back to selected work</Link>
      </section>
    )
  }

  return (
    <article className={`project-detail project-detail--${project.id}`}>
      <nav className="project-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/" viewTransition>Home</Link></li>
          <li><Link to="/#work" viewTransition>Selected work</Link></li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <header className="project-detail-heading">
        <p className="section-index"><span>{project.kind}</span> CASE STUDY</p>
        <h1 style={{ viewTransitionName: `project-${project.slug}` }}>{project.title}</h1>
        <p>{project.desc}</p>
        <p className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</p>
      </header>
      <ProjectVisual id={project.id} />
      <div className="project-detail-grid">
        <section>
          <h2 className="section-index"><span>01</span> THE PROBLEM</h2>
          <p>{project.problem}</p>
        </section>
        <section>
          <h2 className="section-index"><span>02</span> THE APPROACH</h2>
          <p>{project.approach}</p>
        </section>
      </div>
      <section className="project-detail-features">
        <h2 className="section-index"><span>03</span> KEY CAPABILITIES</h2>
        <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
      </section>
      <div className="project-detail-actions">
        {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={15} aria-hidden="true" /></a>}
        {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={15} aria-hidden="true" /></a>}
        <Link to="/#work" viewTransition>Browse all projects <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </article>
  )
}
