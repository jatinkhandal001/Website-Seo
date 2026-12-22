import { useEffect, useRef } from 'react'
import { ReactLenis } from 'lenis/react'

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return
      gsap.registerPlugin(ScrollTrigger)
      const update = time => lenisRef.current?.lenis?.raf(time * 1000)
      const updateScrollTrigger = () => ScrollTrigger.update()
      gsap.ticker.add(update)
      lenisRef.current?.lenis?.on('scroll', updateScrollTrigger)
      cleanup = () => {
        gsap.ticker.remove(update)
        lenisRef.current?.lenis?.off('scroll', updateScrollTrigger)
      }
    }).catch(error => {
      console.error('Unable to connect enhanced scrolling to the animation ticker.', error)
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return (
    <ReactLenis ref={lenisRef} root options={{ autoRaf: false, lerp: 0.085 }}>
      {children}
    </ReactLenis>
  )
}
