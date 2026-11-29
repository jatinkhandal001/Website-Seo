import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function SplitTextReveal({ lines, as: Tag = 'h2', delay = 0, className = '' }) {
  const containerRef = useRef(null)

  useGSAP(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.split-line-inner', { yPercent: 110 }, {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.09,
        delay,
        ease: 'expo.out',
        scrollTrigger: { trigger: containerRef.current, start: 'top 85%', once: true },
      })
    })
    return () => motion.revert()
  }, { scope: containerRef, dependencies: [delay] })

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
