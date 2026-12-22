import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { notes } from '../data'
import { applyPageMetadata, getPageMetadata } from '../seo'

export default function NotePage() {
  const { slug } = useParams()
  const note = notes.find(item => item.slug === slug)

  useEffect(() => {
    return applyPageMetadata(getPageMetadata(window.location.pathname))
  }, [slug])

  if (!note) {
    return (
      <article className="project-detail page-not-found">
        <p className="section-index"><span>404</span> NOTE NOT FOUND</p>
        <h1>This note isn’t in the collection.</h1>
        <Link to="/#notes"><ArrowLeft size={16} aria-hidden="true" /> Back to engineering notes</Link>
      </article>
    )
  }

  return (
    <article className="project-detail note-detail">
      <nav className="project-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/#notes">Engineering notes</Link></li>
          <li aria-current="page">{note.title}</li>
        </ol>
      </nav>
      <header className="project-detail-heading">
        <p className="section-index"><span>{note.n}</span> {note.topic}</p>
        <h1>{note.title}</h1>
        <p>{note.sum}</p>
        <p className="note-author">By <Link to="/">{note.author}</Link></p>
      </header>
      <div className="note-article">
        {note.sections.map(section => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <aside className="note-todos" aria-labelledby="note-todos-heading">
          <h2 id="note-todos-heading">TODO: confirm before publishing</h2>
          <ul>{note.todos.map(todo => <li key={todo}>{todo}</li>)}</ul>
        </aside>
      </div>
      <div className="project-detail-actions">
        <Link to="/#notes"><ArrowLeft size={15} aria-hidden="true" /> Back to engineering notes</Link>
      </div>
    </article>
  )
}
