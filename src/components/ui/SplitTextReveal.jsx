import { useEffect, useRef } from 'react'

export default function SplitTextReveal({ lines, as: Tag = 'h2', delay = 0, className = '' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    let disposed = false
    let motion
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !containerRef.current) return
      gsap.registerPlugin(ScrollTrigger)
      motion = gsap.matchMedia()
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(containerRef.current.querySelectorAll('.split-line-inner'), { yPercent: 110 }, {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.09,
          delay,
          ease: 'expo.out',
          scrollTrigger: { trigger: containerRef.current, start: 'top 85%', once: true },
        })
      })
    }).catch(error => {
      console.error('Unable to initialize the split-text reveal.', error)
    })

    return () => {
      disposed = true
      motion?.revert()
    }
  }, [delay])

  return (
    <Tag ref={containerRef} className={className}>
      {lines.map((line, index) => (
        <span className="split-line-mask" key={`${index}-${line}`}>
          <span className="split-line-inner">{line}</span>
        </span>
      ))}
    </Tag>
  )
}
