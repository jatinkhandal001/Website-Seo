export const Section = ({ id, title, children, className = '' }) => (
  <section id={id} className={`sec ${className}`.trim()} aria-labelledby={`${id}-h`} data-reveal>
    <h2 id={`${id}-h`}>{title}</h2>
    <div className="sec-body">{children}</div>
  </section>
)
