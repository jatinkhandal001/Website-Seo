import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { applyPageMetadata, getPageMetadata } from '../seo'

export default function NotFoundPage() {
  useEffect(() => applyPageMetadata(getPageMetadata(window.location.pathname, window.location.origin)), [])

  return (
    <section className="project-detail page-not-found">
      <p className="section-index"><span>404</span> PAGE NOT FOUND</p>
      <h1>This page isn’t in the collection.</h1>
      <Link to="/" viewTransition><ArrowLeft size={16} aria-hidden="true" /> Back to the portfolio</Link>
    </section>
  )
}
