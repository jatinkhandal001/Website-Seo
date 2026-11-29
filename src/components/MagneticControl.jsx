import { useEffect, useRef } from 'react'

export default function MagneticControl({ children, strength = 0.16 }) {
  const wrapRef = useRef(null)

  useEffect(() => {
    let gsap
    let cleanup = () => {}
    let disposed = false

    import('gsap').then(({ gsap: gsapModule }) => {
      if (disposed) return
      gsap = gsapModule
      const element = wrapRef.current
      if (!element || window.matchMedia('(hover: none)').matches) return

      const moveX = gsap.quickTo(element, 'x', { duration: 0.32, ease: 'power3.out' })
      const moveY = gsap.quickTo(element, 'y', { duration: 0.32, ease: 'power3.out' })
      const move = event => {
        const bounds = element.getBoundingClientRect()
        moveX(Math.max(-9, Math.min(9, (event.clientX - bounds.left - bounds.width / 2) * strength)))
        moveY(Math.max(-7, Math.min(7, (event.clientY - bounds.top - bounds.height / 2) * strength)))
      }
      const reset = () => {
        moveX(0)
        moveY(0)
      }

      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', reset)
      cleanup = () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', reset)
        gsap.set(element, { clearProps: 'transform' })
      }
    })

    return () => {
      disposed = true
      cleanup()
    }
  }, [strength])

  return (
    <span ref={wrapRef} className="magnetic-wrap">
      {children}
    </span>
  )
}
