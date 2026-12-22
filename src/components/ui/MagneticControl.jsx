import { useEffect, useRef } from 'react'

export default function MagneticControl({ children, strength = 0.16 }) {
  const wrapRef = useRef(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    import('gsap').then(({ gsap }) => {
      const element = wrapRef.current
      if (disposed || !element || window.matchMedia('(hover: none)').matches) return

      let move
      let reset
      const context = gsap.context(() => {
        const moveX = gsap.quickTo(element, 'x', { duration: 0.32, ease: 'power3.out' })
        const moveY = gsap.quickTo(element, 'y', { duration: 0.32, ease: 'power3.out' })
        move = event => {
          const bounds = element.getBoundingClientRect()
          moveX(Math.max(-9, Math.min(9, (event.clientX - bounds.left - bounds.width / 2) * strength)))
          moveY(Math.max(-7, Math.min(7, (event.clientY - bounds.top - bounds.height / 2) * strength)))
        }
        reset = () => {
          moveX(0)
          moveY(0)
        }
        element.addEventListener('pointermove', move)
        element.addEventListener('pointerleave', reset)
      }, element)

      cleanup = () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', reset)
        context.revert()
      }
    }).catch(error => {
      console.error('Unable to initialize the magnetic control.', error)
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
