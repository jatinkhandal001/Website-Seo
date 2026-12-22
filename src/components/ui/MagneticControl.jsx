import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export default function MagneticControl({ children, strength = 0.16 }) {
  const wrapRef = useRef(null)

  useGSAP(() => {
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
    return () => {
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      gsap.set(element, { clearProps: 'transform' })
    }
  }, { scope: wrapRef, dependencies: [strength], revertOnUpdate: true })

  return (
    <span ref={wrapRef} className="magnetic-wrap">
      {children}
    </span>
  )
}
