import { useEffect, useRef } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    let gsap
    let disposed = false

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (disposed) return
        gsap = gsapModule.gsap
        gsap.registerPlugin(scrollTriggerModule.ScrollTrigger)

        const lenis = new Lenis({
          lerp: 0.085,
          smoothWheel: true,
          anchors: false,
        })
        lenisRef.current = lenis

        const update = time => lenis.raf(time * 1000)
        gsap.ticker.add(update)
        gsap.ticker.lagSmoothing(0)

        const handleLegacyAnchorClick = event => {
          const link = event.target.closest('a[href^="#"]')
          if (!link) return

          const targetId = link.getAttribute('href')
          const target = document.querySelector(targetId)
          if (!target) return

          event.preventDefault()
          lenis.scrollTo(target, { offset: -60, duration: 1.4 })
          window.history.pushState(null, '', targetId)
        }

        document.documentElement.classList.add('lenis', 'lenis-smooth')
        document.addEventListener('click', handleLegacyAnchorClick)
        lenis.on('scroll', () => scrollTriggerModule.ScrollTrigger.update())

        lenisRef.current.cleanup = () => {
          document.removeEventListener('click', handleLegacyAnchorClick)
          document.documentElement.classList.remove('lenis', 'lenis-smooth')
          gsap.ticker.remove(update)
          lenis.destroy()
        }
      })

    return () => {
      disposed = true
      lenisRef.current?.cleanup?.()
    }
  }, [])

  return children
}
