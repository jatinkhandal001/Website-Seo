import { useEffect, useRef } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { projects, status } from '../data'
import ProjectVisual from './ProjectVisual'

function ProjectData({ project }) {
  return (
    <details className="project-data">
      <summary>Inspect the data flow</summary>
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
  const sectionRef = useRef(null)
  const windowRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    let disposed = false
    let revertMedia = () => {}

    import('gsap').then(async ({ gsap }) => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      if (disposed || !sectionRef.current || !windowRef.current || !trackRef.current) return

      gsap.registerPlugin(ScrollTrigger)
      const section = sectionRef.current
      const viewport = windowRef.current
      const track = trackRef.current
      const media = gsap.matchMedia()
      media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const panels = gsap.utils.toArray('.project-panel', track)
        const fitPanels = () => {
          const panelWidth = Math.min(viewport.clientWidth, 1320)
          panels.forEach(panel => {
            panel.style.width = `${panelWidth}px`
            panel.style.flexBasis = `${panelWidth}px`
          })
        }
        const handleResize = () => {
          fitPanels()
          ScrollTrigger.refresh()
        }
        fitPanels()
        window.addEventListener('resize', handleResize)
        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)
        if (distance() < 1) {
          window.removeEventListener('resize', handleResize)
          panels.forEach(panel => {
            panel.style.removeProperty('width')
            panel.style.removeProperty('flex-basis')
          })
          return
        }

        const horizontal = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            id: 'project-stories',
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: .8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / Math.max(1, panels.length - 1), duration: .25, ease: 'power1.inOut' },
          },
        })

        section.classList.add('is-pinned')
        fitPanels()
        gsap.utils.toArray('.project-visual', track).forEach(visual => {
          gsap.fromTo(visual, { autoAlpha: .72 }, {
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: visual,
              containerAnimation: horizontal,
              start: 'left 90%',
              end: 'left 30%',
              scrub: true,
            },
          })
        })
        gsap.utils.toArray('.project-copy', track).forEach((copy, index) => {
          const reveal = {
            autoAlpha: 1,
            y: 0,
            duration: .65,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          }
          if (index === 0) {
            reveal.scrollTrigger = { trigger: section, start: 'top 82%', once: true }
          } else {
            reveal.scrollTrigger = {
              trigger: copy,
              containerAnimation: horizontal,
              start: 'left 86%',
              once: true,
            }
          }
          gsap.fromTo(copy, { autoAlpha: 0, y: 18 }, reveal)
        })
        ScrollTrigger.refresh()

        return () => {
          window.removeEventListener('resize', handleResize)
          panels.forEach(panel => {
            panel.style.removeProperty('width')
            panel.style.removeProperty('flex-basis')
          })
          section.classList.remove('is-pinned')
        }
      })
      revertMedia = () => media.revert()
    }).catch(error => {
      console.error('Unable to initialize the project-story motion.', error)
    })

    return () => {
      disposed = true
      revertMedia()
    }
  }, [])

  return (
    <section id="work" className="projects-section" aria-labelledby="work-heading" data-reveal ref={sectionRef}>
      <header className="projects-heading">
        <div>
          <p className="section-index"><span>02</span> SELECTED SYSTEMS</p>
          <h2 id="work-heading">Made to<br /><em>make sense.</em></h2>
        </div>
        <p>Four practical builds, each with a different problem to solve. Follow the line from input to outcome.</p>
      </header>
      <div
        className="project-window"
        ref={windowRef}
        tabIndex="0"
        role="region"
        aria-label="Selected projects. Use horizontal scrolling to explore each project."
      >
        <div className="project-track" ref={trackRef}>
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
                  {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={14} aria-hidden="true" /></a>}
                  {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight size={14} aria-hidden="true" /></a>}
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
