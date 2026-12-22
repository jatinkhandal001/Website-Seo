import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import PageLoader from '../ui/PageLoader'

function RouteScrollManager({ location }) {
  useEffect(() => {
    let active = true
    let frame = 0
    const pathname = location.pathname
    const hash = location.hash
    const refreshScrollTriggers = () => {
      Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (!active) return
        gsap.registerPlugin(ScrollTrigger)
        ScrollTrigger.refresh()
      }).catch(error => {
        console.error('Unable to synchronize scroll with the current route.', error)
      })
    }

    if (pathname.startsWith('/projects/')) {
      window.scrollTo(0, 0)
      refreshScrollTriggers()
    }

    if (pathname === '/' && hash) {
      let attempts = 0
      const scrollWhenMounted = () => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))
        if (target) {
          if (target.id === 'main-content') target.focus({ preventScroll: true })
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          const top = target.getBoundingClientRect().top + window.scrollY - 60
          window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
          refreshScrollTriggers()
          return
        }
        if (active && attempts++ < 120) frame = requestAnimationFrame(scrollWhenMounted)
      }
      frame = requestAnimationFrame(scrollWhenMounted)
    }

    return () => {
      active = false
      cancelAnimationFrame(frame)
    }
  }, [location.pathname, location.hash, location.key])

  return null
}

export default function RootLayout() {
  const location = useLocation()
  const [SmoothScroll, setSmoothScroll] = useState(null)

  useEffect(() => {
    const progress = document.querySelector('.scroll-progress span')
    if (!progress) return
    let frame = 0

    const updateProgress = () => {
      frame = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const value = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0
      progress.style.transform = `scaleX(${value})`
    }
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [location.pathname])

  useEffect(() => {
    const motionPreference = window.matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const memory = navigator.deviceMemory
    if (!motionPreference.matches || navigator.hardwareConcurrency < 4 || (memory && memory < 4)) return

    let cancelled = false
    let idleId
    let timeoutId
    const loadSmoothScroll = () => {
      if (cancelled || document.visibilityState === 'hidden') return
      import('./SmoothScroll').then(({ default: Component }) => {
        if (!cancelled) setSmoothScroll(() => Component)
      }).catch(error => {
        console.error('Unable to initialize enhanced scrolling.', error)
      })
    }

    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(loadSmoothScroll, { timeout: 2500 })
    else timeoutId = window.setTimeout(loadSmoothScroll, 1500)

    return () => {
      cancelled = true
      if (idleId) window.cancelIdleCallback(idleId)
      window.clearTimeout(timeoutId)
    }
  }, [])

  useEffect(() => {
    if (location.pathname !== '/') return

    let disposed = false
    let cleanupMotion = () => {}

    import('gsap').then(({ gsap }) => {
      if (disposed) return
      return import('../../motion').then(({ installPortfolioMotion }) => {
        if (!disposed) cleanupMotion = installPortfolioMotion(gsap)
      })
    }).catch(error => {
      console.error('Unable to initialize the portfolio motion system.', error)
    })

    return () => {
      disposed = true
      cleanupMotion()
    }
  }, [location.pathname])

  const content = (
    <>
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <Navbar />
      <main id="main-content" className="site-content" tabIndex="-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <RouteScrollManager location={location} />
    </>
  )
  return SmoothScroll ? <SmoothScroll>{content}</SmoothScroll> : content
}
