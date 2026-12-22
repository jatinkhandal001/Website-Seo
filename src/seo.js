import { profile } from './data.js'
import { getProjectBySlug } from './data/projectsData.js'
import { site } from './site.js'

export function getPageMetadata(pathname = '/', origin = site.url) {
  const projectSlug = pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]
  const project = projectSlug && getProjectBySlug(decodeURIComponent(projectSlug))
  const base = {
    title: `${profile.name} | Full Stack & Website Developer in Jaipur`,
    description: `${profile.name} (${profile.handle}) is a full stack and website developer in Jaipur, building modern web apps with React, Python and FastAPI. Explore selected projects.`,
    canonical: `${origin}/`,
    type: 'profile',
    image: `${origin}/og.png`,
    imageAlt: `${profile.name} — Full Stack and Website Developer in Jaipur`,
    imageType: 'image/png',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  }

  if (!projectSlug && (pathname === '/' || pathname === '/index.html')) return base
  if (!projectSlug) {
    return {
      ...base,
      title: `Page not found | ${profile.name}`,
      description: 'The requested page was not found.',
      canonical: `${origin}${pathname}`,
      robots: 'noindex, follow',
    }
  }
  if (!project) {
    return {
      ...base,
      title: `Project not found | ${profile.name}`,
      description: 'The requested project case study was not found.',
      canonical: `${origin}${pathname}`,
      robots: 'noindex, follow',
    }
  }

  const canonical = `${origin}/projects/${project.slug}/`
  return {
    title: `${project.title} | ${profile.name} — Full Stack Developer`,
    description: project.desc,
    canonical,
    type: 'article',
    image: `${origin}/og/project-${project.slug}.svg`,
    imageAlt: `${project.title} case study by ${profile.name}`,
    imageType: 'image/svg+xml',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  }
}

export function applyPageMetadata(metadata) {
  const updates = [
    [document.querySelector('title'), 'textContent', metadata.title],
    [document.querySelector('meta[name="description"]'), 'content', metadata.description],
    [document.querySelector('meta[name="robots"]'), 'content', metadata.robots],
    [document.querySelector('link[rel="canonical"]'), 'href', metadata.canonical],
    [document.querySelector('meta[property="og:title"]'), 'content', metadata.title],
    [document.querySelector('meta[property="og:description"]'), 'content', metadata.description],
    [document.querySelector('meta[property="og:url"]'), 'content', metadata.canonical],
    [document.querySelector('meta[property="og:type"]'), 'content', metadata.type],
    [document.querySelector('meta[property="og:image"]'), 'content', metadata.image],
    [document.querySelector('meta[property="og:image:alt"]'), 'content', metadata.imageAlt],
    [document.querySelector('meta[property="og:image:type"]'), 'content', metadata.imageType],
    [document.querySelector('meta[name="twitter:title"]'), 'content', metadata.title],
    [document.querySelector('meta[name="twitter:description"]'), 'content', metadata.description],
    [document.querySelector('meta[name="twitter:image"]'), 'content', metadata.image],
  ].filter(([element]) => element)
  const previous = updates.map(([element, property]) => [element, property, element[property]])

  updates.forEach(([element, property, value]) => { element[property] = value })
  return () => previous.forEach(([element, property, value]) => { element[property] = value })
}
