// Runs after `vite build`: pre-renders the React app into dist/index.html (so Google reads real HTML),
// injects JSON-LD structured data, and writes sitemap.xml + robots.txt for the final site URL.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { render } from '../.ssr/entry-server.js'
import { profile, stack, education, projects, notes, faqs, experience } from '../src/data.js'
import { getPageMetadata } from '../src/seo.js'
import { site } from '../src/site.js'

const configuredUrl = site.url
let parsedUrl
try {
  parsedUrl = new URL(configuredUrl)
} catch {
  throw new Error(`Invalid production site URL in src/site.js: "${configuredUrl}".`)
}
if (!['https:', 'http:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password
  || parsedUrl.pathname !== '/' || parsedUrl.search || parsedUrl.hash) {
  throw new Error('The production URL in src/site.js must be an HTTP(S) origin without a path, query, or fragment.')
}
const url = parsedUrl.origin
const realEmail = !profile.email.includes('example.com')
const profilePhoto = fs.existsSync(path.join('public', 'jatin-khandal.webp')) ? '/jatin-khandal.webp' : null
const person = {
  '@type': 'Person', '@id': `${url}/#person`, name: profile.name, givenName: 'Jatin', familyName: 'Khandal', alternateName: [profile.handle], identifier: profile.handle, url, mainEntityOfPage: { '@id': `${url}/#profile` }, homeLocation: { '@type': 'Place', name: 'Jaipur, Rajasthan, India' }, alumniOf: { '@type': 'CollegeOrUniversity', name: education.school.split(',')[0] }, worksFor: experience.filter(e => e.current).map(e => ({ '@type': 'Organization', name: e.company })), hasOccupation: { '@type': 'Occupation', name: 'Full Stack Developer', occupationLocation: { '@type': 'City', name: 'Jaipur' } },
  jobTitle: 'Full Stack Developer',
  description: `${profile.name} (${profile.handle}) is a full stack and website developer in Jaipur, Rajasthan, building modern web apps with Python, React and FastAPI, with a focus on AI and machine learning.`,
  address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' },
  affiliation: { '@type': 'CollegeOrUniversity', name: education.school.split(',')[0] },
  knowsAbout: [...stack, 'Full-stack development', 'Website development', 'Web application development', 'Software engineering', 'REST APIs', 'Artificial intelligence', 'Machine learning'],
  sameAs: [profile.github, profile.linkedin, profile.otherPortfolio].filter(Boolean),
  ...(realEmail && { email: profile.email }),
  ...(profilePhoto && { image: `${url}${profilePhoto}` }),
}
const dates = { datePublished: site.published, dateModified: site.updated }
const byPerson = { author: { '@id': person['@id'], name: profile.name }, publisher: { '@id': person['@id'], name: profile.name } }
const projectNodes = projects.map(project => ({
  '@type': 'CreativeWork',
  '@id': `${url}/projects/${project.id}/#project`,
  name: project.title,
  headline: project.title,
  ...dates,
  ...byPerson,
  description: project.desc,
  url: `${url}/projects/${project.id}/`,
  image: `${url}/og/project-${project.id}.png`,
  mainEntityOfPage: `${url}/projects/${project.id}/`,
  creator: { '@id': person['@id'] },
  isPartOf: { '@id': `${url}/#website` },
  inLanguage: 'en-IN',
  keywords: project.tags,
}))
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${url}/#website`, url: `${url}/`, name: profile.name, description: person.description, alternateName: [`${profile.name} Portfolio`, profile.handle, `${profile.handle} portfolio`], inLanguage: 'en-IN', publisher: { '@id': person['@id'] } },
    { '@type': 'ImageObject', '@id': `${url}/#primaryimage`, url: `${url}/og.png`, contentUrl: `${url}/og.png`, width: 1200, height: 630, caption: `${profile.name} — Full Stack and Website Developer in Jaipur` },
    { '@type': 'ProfilePage', '@id': `${url}/#profile`, url: `${url}/`, headline: `${profile.name} | Full Stack & Website Developer in Jaipur`, ...dates, ...byPerson, mainEntityOfPage: `${url}/`, name: `${profile.name} | Full Stack & Website Developer in Jaipur`, description: person.description, inLanguage: 'en-IN', isPartOf: { '@id': `${url}/#website` }, primaryImageOfPage: { '@id': `${url}/#primaryimage` }, about: { '@id': person['@id'] }, mainEntity: { '@id': person['@id'] }, hasPart: projectNodes.map(project => ({ '@id': project['@id'] })) },
    { '@type': 'ItemList', '@id': `${url}/#selected-projects`, name: 'Selected software projects', itemListElement: projectNodes.map((project, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@id': project['@id'] } })) },
    { '@type': 'FAQPage', '@id': `${url}/#faq`, url: `${url}/#faq`, name: `About ${profile.name}`, headline: `About ${profile.name}`, description: `Questions and answers about ${profile.name}.`, ...dates, ...byPerson, mainEntityOfPage: `${url}/`, mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ...projectNodes,
    person,
  ],
}

function projectGraph(project) {
  const projectNode = projectNodes.find(node => node['@id'] === `${url}/projects/${project.id}/#project`)
  const projectUrl = `${url}/projects/${project.id}/`
  const breadcrumbId = `${projectUrl}#breadcrumb`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': projectUrl,
        url: projectUrl,
        name: `${project.title} | ${profile.name}`,
        headline: project.title,
        ...dates,
        ...byPerson,
        description: project.desc,
        inLanguage: 'en-IN',
        isPartOf: { '@id': `${url}/#website` },
        mainEntity: { '@id': projectNode['@id'] },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: projectNode.image,
          contentUrl: projectNode.image,
          width: 1200,
          height: 630,
        },
        breadcrumb: { '@id': breadcrumbId },
      },
      projectNode,
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url: `${url}/`,
        name: profile.name,
        alternateName: [`${profile.name} Portfolio`, profile.handle],
        inLanguage: 'en-IN',
        publisher: { '@id': person['@id'] },
      },
      person,
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${url}/` },
          { '@type': 'ListItem', position: 2, name: 'Selected work', item: `${url}/#work` },
          { '@type': 'ListItem', position: 3, name: project.title, item: projectUrl },
        ],
      },
    ],
  }
}

function noteGraph(note) {
  const noteUrl = `${url}/notes/${note.slug}/`
  const articleId = `${noteUrl}#article`
  const breadcrumbId = `${noteUrl}#breadcrumb`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url: `${url}/`,
        name: profile.name,
        alternateName: [`${profile.name} Portfolio`, profile.handle],
        inLanguage: 'en-IN',
        publisher: { '@id': person['@id'] },
      },
      {
        '@type': 'WebPage',
        '@id': noteUrl,
        url: noteUrl,
        name: `${note.title} | ${profile.name}`,
        description: `${note.sum} By ${profile.name}.`,
        inLanguage: 'en-IN',
        isPartOf: { '@id': `${url}/#website` },
        mainEntity: { '@id': articleId },
        breadcrumb: { '@id': breadcrumbId },
      },
      {
        '@type': 'BlogPosting',
        '@id': articleId,
        headline: note.title,
        image: `${url}/og.png`,
        datePublished: '2026-12-22',
        dateModified: site.updated,
        description: note.sum,
        url: noteUrl,
        author: { '@id': person['@id'], name: note.author },
        publisher: byPerson.publisher,
        mainEntityOfPage: { '@id': noteUrl },
        isPartOf: { '@id': `${url}/#website` },
        inLanguage: 'en-IN',
      },
      person,
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${url}/` },
          { '@type': 'ListItem', position: 2, name: 'Engineering notes', item: `${url}/#notes` },
          { '@type': 'ListItem', position: 3, name: note.title, item: noteUrl },
        ],
      },
    ],
  }
}

function escapeAttribute(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

function escapeXml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function replaceMeta(html, attribute, name, content) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${name}"\\s+content=")[^"]*("\\s*\\/?>)`)
  assert.match(html, pattern, `Missing ${attribute} metadata: ${name}`)
  return html.replace(pattern, (_match, prefix, suffix) => `${prefix}${escapeAttribute(content)}${suffix}`)
}

function replaceAlternate(html, language, canonical) {
  const pattern = new RegExp(`(<link\\s+rel="alternate"\\s+hreflang="${language}"\\s+href=")[^"]*("\\s*\\/?>)`)
  assert.match(html, pattern, `Missing alternate link: ${language}`)
  return html.replace(pattern, (_match, prefix, suffix) => `${prefix}${escapeAttribute(canonical)}${suffix}`)
}

function applyMetadata(html, metadata) {
  const titlePattern = /<title>[\s\S]*?<\/title>/
  const canonicalPattern = /(<link\s+rel="canonical"\s+href=")[^"]*("\s*\/?>)/
  assert.match(html, titlePattern, 'Missing page title element.')
  assert.match(html, canonicalPattern, 'Missing canonical link element.')
  html = html.replace(titlePattern, `<title>${escapeAttribute(metadata.title)}</title>`)
  html = html.replace(canonicalPattern, (_match, prefix, suffix) => `${prefix}${escapeAttribute(metadata.canonical)}${suffix}`)
  html = replaceMeta(html, 'name', 'description', metadata.description)
  html = replaceMeta(html, 'name', 'robots', metadata.robots)
  html = replaceMeta(html, 'property', 'og:type', metadata.type)
  html = replaceMeta(html, 'property', 'og:title', metadata.title)
  html = replaceMeta(html, 'property', 'og:description', metadata.description)
  html = replaceMeta(html, 'property', 'og:url', metadata.canonical)
  html = replaceMeta(html, 'property', 'og:image', metadata.image)
  html = replaceMeta(html, 'property', 'og:image:type', metadata.imageType)
  html = replaceMeta(html, 'property', 'og:image:alt', metadata.imageAlt)
  html = replaceMeta(html, 'property', 'og:image:width', metadata.imageWidth)
  html = replaceMeta(html, 'property', 'og:image:height', metadata.imageHeight)
  html = replaceMeta(html, 'name', 'twitter:title', metadata.title)
  html = replaceMeta(html, 'name', 'twitter:description', metadata.description)
  html = replaceMeta(html, 'name', 'twitter:image', metadata.image)
  html = replaceMeta(html, 'name', 'twitter:image:alt', metadata.imageAlt)
  html = replaceAlternate(html, 'en-IN', metadata.canonical)
  return replaceAlternate(html, 'x-default', metadata.canonical)
}

function validateRouteMetadata(html, pathname, metadata) {
  const expected = [
    [/<title>([\s\S]*?)<\/title>/, metadata.title, 'title'],
    [/<meta name="description" content="([^"]*)"/, metadata.description, 'description'],
    [/<link rel="canonical" href="([^"]*)"/, metadata.canonical, 'canonical'],
    [/<meta property="og:title" content="([^"]*)"/, metadata.title, 'Open Graph title'],
    [/<meta property="og:description" content="([^"]*)"/, metadata.description, 'Open Graph description'],
    [/<meta property="og:url" content="([^"]*)"/, metadata.canonical, 'Open Graph URL'],
    [/<meta property="og:image" content="([^"]*)"/, metadata.image, 'Open Graph image'],
    [/<meta name="twitter:title" content="([^"]*)"/, metadata.title, 'Twitter title'],
    [/<meta name="twitter:description" content="([^"]*)"/, metadata.description, 'Twitter description'],
    [/<meta name="twitter:image" content="([^"]*)"/, metadata.image, 'Twitter image'],
  ]
  for (const [pattern, value, label] of expected) {
    const match = html.match(pattern)
    assert.ok(match, `Missing ${label} on ${pathname}.`)
    assert.equal(match[1], escapeAttribute(value), `Incorrect ${label} on ${pathname}.`)
  }
  assert.equal((html.match(/<title>/g) || []).length, 1, `Expected one title on ${pathname}.`)
  assert.equal((html.match(/<meta name="description"/g) || []).length, 1, `Expected one description on ${pathname}.`)
  assert.equal((html.match(/<link rel="canonical"/g) || []).length, 1, `Expected one canonical on ${pathname}.`)
  assert.ok(html.includes(`<meta property="og:type" content="${metadata.type}"`), `Incorrect Open Graph type on ${pathname}.`)
  assert.ok(html.includes(`<meta name="robots" content="${metadata.robots}"`), `Incorrect robots metadata on ${pathname}.`)
  assert.ok(html.includes(`<link rel="alternate" hreflang="en-IN" href="${metadata.canonical}"`), `Incorrect en-IN alternate on ${pathname}.`)
  assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${metadata.canonical}"`), `Incorrect x-default alternate on ${pathname}.`)
  for (const image of html.match(/<img\b[^>]*>/g) || []) {
    assert.ok(/\balt=/.test(image), `Image is missing alternative text on ${pathname}: ${image}`)
  }
}

function wrapTitle(title, limit = 24) {
  const lines = []
  let line = ''
  for (const word of title.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > limit && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, 3)
}

function projectOgSvg(project) {
  const lines = wrapTitle(project.title)
  const title = lines.map((line, index) => (
    `<text x="88" y="${300 + index * 88}" fill="#f3f6ff" font-family="Arial, sans-serif" font-size="68" font-weight="700">${escapeXml(line)}</text>`
  )).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#13213a"/><stop offset="1" stop-color="#253c5e"/></linearGradient><linearGradient id="accent"><stop stop-color="#91aaff"/><stop offset="1" stop-color="#55d5df"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#wash)"/><circle cx="1030" cy="90" r="290" fill="#7455d9" opacity=".18"/><rect x="0" width="14" height="630" fill="url(#accent)"/>
  <text x="88" y="106" fill="#55d5df" font-family="Arial, sans-serif" font-size="22" letter-spacing="5">${escapeXml(project.kind.toUpperCase())}</text>
  ${title}
  <text x="88" y="548" fill="#afbdd2" font-family="Arial, sans-serif" font-size="24" letter-spacing="3">JATIN KHANDAL  /  SELECTED WORK</text>
  <rect x="88" y="578" width="1000" height="2" fill="#91aaff" opacity=".48"/>
</svg>`
}

const shell = fs.readFileSync('dist/index.html', 'utf8').replaceAll('__SITE_URL__', url)
  .replaceAll('__PUBLISHED__', site.published)
  .replaceAll('__UPDATED__', site.updated)
const homeHtml = applyMetadata(shell, getPageMetadata('/', url))
  .replace('content="__PRERENDERED_PATH__"', 'content="/"')
  .replace('<!--app-->', await render('/'))
  .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`)
fs.writeFileSync('dist/index.html', homeHtml)
validateRouteMetadata(homeHtml, '/', getPageMetadata('/', url))

const ogDirectory = path.join('dist', 'og')
fs.mkdirSync(ogDirectory, { recursive: true })
for (const project of projects) {
  const pathname = `/projects/${project.id}/`
  const metadata = getPageMetadata(pathname, url)
  const markup = await render(pathname)
  const projectHtml = applyMetadata(shell, metadata)
    .replace('content="__PRERENDERED_PATH__"', `content="${pathname}"`)
    .replace('<!--app-->', markup)
    .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(projectGraph(project)).replace(/</g, '\\u003c')}</script>`)
  const outputDirectory = path.join('dist', 'projects', project.id)
  fs.mkdirSync(outputDirectory, { recursive: true })
  fs.writeFileSync(path.join(outputDirectory, 'index.html'), projectHtml)
  validateRouteMetadata(projectHtml, pathname, metadata)

  const imagePath = path.join(ogDirectory, `project-${project.id}.png`)
  await sharp(Buffer.from(projectOgSvg(project))).png().toFile(imagePath)
  const imageMetadata = await sharp(imagePath).metadata()
  assert.equal(imageMetadata.width, 1200, `Unexpected project share-image width: ${project.id}`)
  assert.equal(imageMetadata.height, 630, `Unexpected project share-image height: ${project.id}`)
}

for (const note of notes) {
  const pathname = `/notes/${note.slug}/`
  const metadata = getPageMetadata(pathname, url)
  const markup = await render(pathname)
  const noteHtml = applyMetadata(shell, metadata)
    .replace('content="__PRERENDERED_PATH__"', `content="${pathname}"`)
    .replace('<!--app-->', markup)
    .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(noteGraph(note)).replace(/</g, '\\u003c')}</script>`)
  const outputDirectory = path.join('dist', 'notes', note.slug)
  fs.mkdirSync(outputDirectory, { recursive: true })
  fs.writeFileSync(path.join(outputDirectory, 'index.html'), noteHtml)
  validateRouteMetadata(noteHtml, pathname, metadata)
}

const lastmod = new Date().toISOString().slice(0, 10)
const sitemapEntries = [
  [`${url}/`, '1.0'],
  ...projects.map(project => [`${url}/projects/${project.id}/`, '0.8']),
  ...notes.map(note => [`${url}/notes/${note.slug}/`, '0.7']),
]
  .map(([location, priority]) => `<url><loc>${location}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>${priority}</priority></url>`)
  .join('')
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapEntries}</urlset>\n`)
fs.writeFileSync('dist/llms.txt', `# ${profile.name} (${profile.handle})\n\n> ${profile.name}, also known online as ${profile.handle}, is a ${profile.role} based in ${profile.location}, working with React, Python and FastAPI.\n\n- Portfolio: ${url}/\n- GitHub: ${profile.github}\n- LinkedIn: ${profile.linkedin}\n\n## Projects\n${projects.map(p => `- [${p.title}](${url}/projects/${p.id}/): ${p.desc}`).join('\n')}\n\n## Engineering notes\n${notes.map(note => `- [${note.title}](${url}/notes/${note.slug}/): ${note.sum}`).join('\n')}\n`)
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`)

const builtHtml = fs.readFileSync('dist/index.html', 'utf8')
const titleCount = (builtHtml.match(/<title>/g) || []).length
const descriptionCount = (builtHtml.match(/<meta name="description"/g) || []).length
const canonicalCount = (builtHtml.match(/<link rel="canonical"/g) || []).length
assert.equal(titleCount, 1, 'Expected exactly one page title.')
assert.equal(descriptionCount, 1, 'Expected exactly one meta description.')
assert.equal(canonicalCount, 1, 'Expected exactly one canonical URL.')
assert.ok(builtHtml.includes('<title>Jatin Khandal | Full Stack &amp; Website Developer in Jaipur</title>'), 'Homepage title does not target the name, role, and location.')
assert.ok(/<meta name="description" content="[^"]*Jatin Khandal \(jatinkhandal001\) is a full stack and website developer in Jaipur/i.test(builtHtml), 'Meta description does not naturally include the name, role, and location.')
assert.ok(builtHtml.includes(`<link rel="canonical" href="${url}/"`), 'Canonical URL does not match the production origin.')
assert.ok(builtHtml.includes(`<meta property="og:url" content="${url}/"`), 'Open Graph URL does not match the canonical URL.')
assert.ok(!builtHtml.includes('__SITE_URL__') && !builtHtml.includes('<!--app-->') && !builtHtml.includes('<!--jsonld-->'), 'Unreplaced prerender placeholders remain in the output.')
assert.equal((builtHtml.match(/<h1(?:\s|>)/g) || []).length, 1, 'Expected exactly one H1 in prerendered HTML.')

const elementIds = new Set([...builtHtml.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id))
for (const [, fragment] of builtHtml.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(elementIds.has(fragment), `Internal link points to a missing element: #${fragment}`)
}
for (const image of builtHtml.match(/<img\b[^>]*>/g) || []) {
  assert.ok(/\balt=/.test(image), `Image is missing alternative text: ${image}`)
}

const jsonLdMatch = builtHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
assert.ok(jsonLdMatch, 'Structured data was not emitted.')
const emittedGraph = JSON.parse(jsonLdMatch[1])
assert.equal(emittedGraph['@context'], 'https://schema.org', 'Unexpected structured-data context.')
assert.ok(emittedGraph['@graph'].some(item => item['@type'] === 'Person' && item.name === profile.name), 'Person schema is missing.')
assert.ok(emittedGraph['@graph'].some(item => item['@type'] === 'WebSite'), 'WebSite schema is missing.')
assert.ok(emittedGraph['@graph'].some(item => item['@type'] === 'ProfilePage'), 'ProfilePage schema is missing.')
assert.ok(emittedGraph['@graph'].some(item => item['@type'] === 'ImageObject' && item.contentUrl === `${url}/og.png`), 'Homepage image schema is missing.')
const emittedProjects = emittedGraph['@graph'].filter(item => item['@type'] === 'CreativeWork')
assert.equal(emittedProjects.length, projects.length, 'CreativeWork schema does not match the visible project count.')
for (const project of projects) {
  const projectNode = emittedProjects.find(item => item['@id'] === `${url}/projects/${project.id}/#project`)
  assert.ok(projectNode, `CreativeWork schema is missing for project: ${project.id}`)
  const projectHtml = fs.readFileSync(path.join('dist', 'projects', project.id, 'index.html'), 'utf8')
  assert.ok(projectHtml.includes(`<title>${escapeAttribute(`${project.title} | ${profile.name} — Full Stack Developer`)}</title>`), `Project page title is missing: ${project.id}`)
  assert.ok(projectHtml.includes(`<link rel="canonical" href="${url}/projects/${project.id}/"`), `Project canonical URL is missing: ${project.id}`)
  assert.ok(projectHtml.includes(`https://schema.org`), `Project structured data is missing: ${project.id}`)
  const projectImagePath = path.join('dist', 'og', `project-${project.id}.png`)
  assert.ok(fs.existsSync(projectImagePath), `Project OG image is missing: ${project.id}`)
  const projectImageMetadata = await sharp(projectImagePath).metadata()
  assert.deepEqual([projectImageMetadata.width, projectImageMetadata.height], [1200, 630], `Project OG image dimensions are invalid: ${project.id}`)
  const projectJsonLd = JSON.parse(projectHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  const projectPage = projectJsonLd['@graph'].find(item => item['@type'] === 'WebPage')
  const breadcrumb = projectJsonLd['@graph'].find(item => item['@type'] === 'BreadcrumbList')
  assert.equal(projectPage?.breadcrumb?.['@id'], `${url}/projects/${project.id}/#breadcrumb`, `Project breadcrumb reference is missing: ${project.id}`)
  assert.deepEqual(breadcrumb?.itemListElement.map(item => item.position), [1, 2, 3], `Project breadcrumb positions are invalid: ${project.id}`)
  assert.equal(projectJsonLd['@graph'].find(item => item['@type'] === 'Person')?.name, profile.name, `Project Person schema is missing: ${project.id}`)
  assert.ok(projectHtml.includes(`og/project-${project.id}.png`), `Project Open Graph image is missing: ${project.id}`)
  assert.ok(projectHtml.includes(`<meta name="twitter:image" content="${url}/og/project-${project.id}.png"`), `Project Twitter image is missing: ${project.id}`)
}
const projectList = emittedGraph['@graph'].find(item => item['@type'] === 'ItemList')
assert.equal(projectList?.itemListElement.length, projects.length, 'Selected-projects ItemList does not match the project count.')
const emittedPerson = emittedGraph['@graph'].find(item => item['@type'] === 'Person')
assert.deepEqual(emittedPerson.sameAs, [profile.github, profile.linkedin, profile.otherPortfolio].filter(Boolean), 'Person schema has unexpected profile links.')
assert.equal(emittedPerson.image, profilePhoto ? `${url}${profilePhoto}` : undefined, 'Person photo schema must only include an existing profile photo.')

for (const note of notes) {
  const notePath = path.join('dist', 'notes', note.slug, 'index.html')
  assert.ok(fs.existsSync(notePath), `Pre-rendered note page is missing: ${note.slug}`)
  const noteHtml = fs.readFileSync(notePath, 'utf8')
  assert.ok(noteHtml.includes(`<title>${escapeAttribute(`${note.title} | ${profile.name}`)}</title>`), `Note title is missing: ${note.slug}`)
  assert.ok(noteHtml.includes(`<link rel="canonical" href="${url}/notes/${note.slug}/"`), `Note canonical URL is missing: ${note.slug}`)
  assert.ok(noteHtml.includes(`<meta property="og:url" content="${url}/notes/${note.slug}/"`), `Note Open Graph URL is missing: ${note.slug}`)
  assert.ok(noteHtml.includes(`<meta name="twitter:title" content="${escapeAttribute(`${note.title} | ${profile.name}`)}"`), `Note Twitter title is missing: ${note.slug}`)
  assert.ok(noteHtml.includes(`By ${profile.name}`), `Note author is missing from visible content: ${note.slug}`)
  assert.ok(noteHtml.includes('TODO: confirm before publishing'), `Note TODO guidance is missing: ${note.slug}`)
  const noteGraphData = JSON.parse(noteHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  const article = noteGraphData['@graph'].find(item => item['@type'] === 'BlogPosting')
  const noteBreadcrumb = noteGraphData['@graph'].find(item => item['@type'] === 'BreadcrumbList')
  assert.equal(article?.author?.name, profile.name, `Note author schema is incorrect: ${note.slug}`)
  assert.deepEqual(noteBreadcrumb?.itemListElement.map(item => item.position), [1, 2, 3], `Note breadcrumb positions are invalid: ${note.slug}`)
  assert.ok(noteGraphData['@graph'].some(item => item['@type'] === 'Person' && item.name === profile.name), `Note Person schema is missing: ${note.slug}`)
  assert.ok(noteGraphData['@graph'].some(item => item['@type'] === 'WebSite'), `Note WebSite schema is missing: ${note.slug}`)
}

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
assert.ok(sitemap.includes(`<loc>${url}/</loc>`), 'Sitemap does not include the canonical homepage.')
assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'Sitemap namespace is missing.')
for (const project of projects) {
  assert.ok(sitemap.includes(`<loc>${url}/projects/${project.id}/</loc>`), `Sitemap is missing the project route: ${project.id}`)
}
for (const note of notes) {
  assert.ok(sitemap.includes(`<loc>${url}/notes/${note.slug}/</loc>`), `Sitemap is missing the note route: ${note.slug}`)
}
const robots = fs.readFileSync('dist/robots.txt', 'utf8')
assert.ok(robots.includes(`Sitemap: ${url}/sitemap.xml`), 'robots.txt does not point to the generated sitemap.')
assert.ok(robots.includes('User-agent: *') && robots.includes('Allow: /'), 'robots.txt does not allow public crawling.')

fs.rmSync('.ssr', { recursive: true, force: true })
console.log(`Pre-rendered for ${url}`)
console.log('SEO output validated: metadata, canonical, structured data, sitemap, and robots.txt.')
