import { useEffect, useRef, useState } from 'react'
import { Download, Menu, Moon, Sun, X } from 'lucide-react'
import Hero from './components/Hero'
import Work from './components/Work'
import Notes from './components/Notes'
import About from './components/About'
import Contact from './components/Contact'
import Technology from './components/Technology'
import Architecture from './components/Architecture'
import Journey from './components/Journey'
import Terminal from './components/Terminal'
import { profile } from './data'

const navigationItems = [
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Technology' },
  { id: 'work', label: 'Selected work' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'journey', label: 'Experience' },
  { id: 'notes', label: 'Field notes' },
  { id: 'terminal', label: 'Console' },
  { id: 'contact', label: 'Contact' },
]

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  const themeColor = document.querySelector('meta[name="theme-color"]')
  if (themeColor) themeColor.content = theme === 'dark' ? '#14233a' : '#f6f8fd'
  try { localStorage.setItem('theme', theme) } catch {}
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const progressRef = useRef(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}

    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('./motion')])
      .then(([{ gsap }, { ScrollTrigger }, { installPortfolioMotion }]) => {
        if (disposed) return
        cleanup = installPortfolioMotion(gsap, ScrollTrigger)
      })
      .catch(error => {
        console.error('Unable to initialize the portfolio motion system.', error)
      })

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' })

    document.querySelectorAll('[data-reveal]').forEach(section => revealObserver.observe(section))
    return () => revealObserver.disconnect()
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
      if (!visible.length) return
      visible.sort((a, b) => (
        Math.abs(a.boundingClientRect.top - window.innerHeight * .45)
        - Math.abs(b.boundingClientRect.top - window.innerHeight * .45)
      ))
      setActiveSection(visible[0].target.id)
    }, { rootMargin: '-40% 0px -50% 0px' })

    document.querySelectorAll('main > header[id], main > section[id]').forEach(section => sectionObserver.observe(section))
    return () => sectionObserver.disconnect()
  }, [])

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
      })
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    updateProgress()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <>
      <div className="scroll-progress" aria-hidden="true"><span ref={progressRef} /></div>
      <a href="#work" className="skip">Skip to content</a>
      <aside className={`side-rail ${menuOpen ? 'menu-open' : ''}`}>
        <div className="rail-top">
          <a href="#top" className="brand" aria-label="Jatin Khandal, home"><span>JK</span><i>®</i></a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen(open => !open)}
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            {menuOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
          </button>
        </div>
        <nav id="primary-nav" className={menuOpen ? 'open' : ''} aria-label="Primary">
          <p className="nav-caption">INDEX <span>— 2026</span></p>
          {navigationItems.map(({ id, label }, index) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
              <span className="nav-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{label}</span>
              <i aria-hidden="true">↗</i>
            </a>
          ))}
        </nav>
        <div className="rail-bottom">
          <a className="resume-link" href={profile.resume} target="_blank" rel="noopener noreferrer" aria-label="Open resume in a new tab">
            <Download size={15} aria-hidden="true" /><span>Resume</span>
          </a>
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle light and dark theme">
            <Sun size={16} className="i-sun" aria-hidden="true" />
            <Moon size={16} className="i-moon" aria-hidden="true" />
          </button>
          <span className="rail-location">JAIPUR / INDIA</span>
        </div>
      </aside>
      <main className="site-content">
        <Hero />
        <About />
        <Technology />
        <Work />
        <Architecture />
        <Journey />
        <Notes />
        <Terminal />
        <Contact />
        <footer className="foot">
          <span>© {new Date().getFullYear()} {profile.name} ({profile.handle})</span>
          <span><a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a><a href={profile.github} rel="me noopener noreferrer">GitHub</a><a href={profile.linkedin} rel="me noopener noreferrer">LinkedIn</a></span>
        </footer>
      </main>
    </>
  )
}
