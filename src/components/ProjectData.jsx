import { useEffect, useRef } from 'react'

export default function ProjectData({ project }) {
  const flipRef = useRef(null)
  const detailsRef = useRef(null)
  const pluginsRef = useRef(null)
  const contextRef = useRef(null)

  useEffect(() => {
    let disposed = false
    Promise.all([import('gsap'), import('gsap/Flip'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { Flip }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(Flip, ScrollTrigger)
      pluginsRef.current = { gsap, Flip, ScrollTrigger }
    }).catch(error => {
      console.error('Unable to initialize the project data animation.', error)
    })

    return () => {
      disposed = true
      contextRef.current?.revert()
      pluginsRef.current = null
    }
  }, [])

  const captureLayout = event => {
    const { Flip } = pluginsRef.current || {}
    if (!Flip) return
    const panel = event.currentTarget.closest('.project-panel')
    flipRef.current = Flip.getState(panel)
  }

  const animateLayout = state => {
    const plugins = pluginsRef.current
    if (!plugins || !detailsRef.current) return
    contextRef.current?.revert()
    contextRef.current = plugins.gsap.context(() => {
      plugins.Flip.from(state, {
        duration: 0.65,
        ease: 'expo.inOut',
        nested: true,
        onComplete: () => plugins.ScrollTrigger.refresh(),
      })
    }, detailsRef.current)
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
