import { useRef } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(Flip, ScrollTrigger, useGSAP)

export default function ProjectData({ project }) {
  const flipRef = useRef(null)
  const detailsRef = useRef(null)
  const { contextSafe } = useGSAP({ scope: detailsRef })

  const animateLayout = contextSafe(state => {
    Flip.from(state, {
      duration: 0.65,
      ease: 'expo.inOut',
      nested: true,
      onComplete: () => ScrollTrigger.refresh(),
    })
  })

  const captureLayout = event => {
    const panel = event.currentTarget.closest('.project-panel')
    flipRef.current = Flip.getState(panel)
  }

  const handleToggle = () => {
    const state = flipRef.current
    if (!state) return
    flipRef.current = null
    requestAnimationFrame(() => animateLayout(state))
  }

  return (
    <details ref={detailsRef} className="project-data" onToggle={handleToggle}>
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
