import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Download, Menu, Moon, Sun, X } from 'lucide-react'
import { profile } from '../../data'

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
  try { localStorage.setItem('theme', theme) } catch (error) {
    console.warn('Unable to save the selected theme.', error)
  }
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname !== '/' || !('IntersectionObserver' in window)) return

    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
      if (!visible.length) return
      visible.sort((a, b) => (
        Math.abs(a.boundingClientRect.top - window.innerHeight * .45)
        - Math.abs(b.boundingClientRect.top - window.innerHeight * .45)
      ))
      setActiveSection(visible[0].target.id)
    }, { rootMargin: '-40% 0px -50% 0px' })

    const main = document.querySelector('main.site-content')
    if (!main) return () => sectionObserver.disconnect()
    const observed = new Set()
    const observeSections = () => {
      main.querySelectorAll('header[id], section[id]').forEach(section => {
        if (observed.has(section)) return
        observed.add(section)
        sectionObserver.observe(section)
      })
    }
    const mutationObserver = new MutationObserver(observeSections)
    observeSections()
    mutationObserver.observe(main, { childList: true, subtree: true })
    return () => {
      mutationObserver.disconnect()
      sectionObserver.disconnect()
    }
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    document.body.classList.add('menu-open')
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  return (
    <>
      <Link to="/#main-content" className="skip">Skip to main content</Link>
      <aside className={`side-rail ${menuOpen ? 'menu-open' : ''}`}>
        <div className="rail-top">
          <Link to="/" className="brand" aria-label="Jatin Khandal, home"><span>JK</span><i>®</i></Link>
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
            <Link key={id} to={`/#${id}`} aria-current={pathname === '/' && activeSection === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
              <span className="nav-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{label}</span>
              <i aria-hidden="true">↗</i>
            </Link>
          ))}
        </nav>
        <div className="rail-bottom">
          <a className="resume-link" href={profile.resume} target="_blank" rel="noopener noreferrer" aria-label="Open resume in a new tab">
            <Download size={15} aria-hidden="true" /><span>Resume</span>
          </a>
          <a className="portfolio-link" href={profile.otherPortfolio} target="_blank" rel="noopener noreferrer" aria-label="Open other portfolio in a new tab" title="Other portfolio">
            <span>Other portfolio</span><ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle light and dark theme">
            <Sun size={16} className="i-sun" aria-hidden="true" />
            <Moon size={16} className="i-moon" aria-hidden="true" />
          </button>
          <span className="rail-location">JAIPUR / INDIA</span>
        </div>
      </aside>
    </>
  )
}
