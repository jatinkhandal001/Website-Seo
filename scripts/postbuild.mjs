// Runs after `vite build`: pre-renders the React app into dist/index.html (so Google reads real HTML),
// injects JSON-LD structured data, and writes sitemap.xml + robots.txt for the final site URL.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { render } from '../.ssr/entry-server.js'
import { profile, stack, education, projects, faqs, experience } from '../src/data.js'
import { getPageMetadata } from '../src/seo.js'
import { site } from '../src/site.js'

const configuredUrl = process.env.SITE_URL || process.env.URL || site.url
let parsedUrl
try {
  parsedUrl = new URL(configuredUrl)
} catch {
  throw new Error(`Invalid production site URL: "${configuredUrl}". Set SITE_URL to an absolute origin.`)
}
if (!['https:', 'http:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password
  || parsedUrl.pathname !== '/' || parsedUrl.search || parsedUrl.hash) {
  throw new Error('SITE_URL must be an HTTP(S) origin without a path, query, or fragment.')
}
const url = parsedUrl.origin
const realEmail = !profile.email.includes('example.com')
const person = {
  '@type': 'Person', '@id': `${url}/#person`, name: profile.name, givenName: 'Jatin', familyName: 'Khandal', alternateName: [profile.handle, `${profile.name} Jaipur`, `${profile.name} developer`], identifier: profile.handle, url, mainEntityOfPage: { '@id': `${url}/#profile` }, homeLocation: { '@type': 'Place', name: 'Jaipur, Rajasthan, India' }, alumniOf: { '@type': 'CollegeOrUniversity', name: education.school.split(',')[0] }, worksFor: experience.filter(e => e.current).map(e => ({ '@type': 'Organization', name: e.company })), hasOccupation: { '@type': 'Occupation', name: 'Full Stack Developer', occupationLocation: { '@type': 'City', name: 'Jaipur' } },
  jobTitle: 'Full Stack Developer',
  description: `${profile.name} (${profile.handle}) is a full stack and website developer in Jaipur, Rajasthan, building modern web apps with Python, React and FastAPI, with a focus on AI and machine learning.`,
  image: { '@id': `${url}/#primaryimage` },
  address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' },
  affiliation: { '@type': 'CollegeOrUniversity', name: education.school.split(',')[0] },
  knowsAbout: [...stack, 'Full-stack development', 'Website development', 'Web application development', 'Software engineering', 'REST APIs', 'Artificial intelligence', 'Machine learning'],
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
  ...(realEmail && { email: profile.email }),
}
const projectNodes = projects.map(project => ({
  '@type': 'CreativeWork',
  '@id': `${url}/projects/${project.id}/#project`,
  name: project.title,
  description: project.desc,
  url: `${url}/projects/${project.id}/`,
  image: `${url}/og/project-${project.id}.svg`,
  mainEntityOfPage: `${url}/projects/${project.id}/`,
  creator: { '@id': person['@id'] },
  isPartOf: { '@id': `${url}/#website` },
  inLanguage: 'en-IN',
  keywords: project.tags,
}))
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${url}/#website`, url: `${url}/`, name: profile.name, alternateName: [`${profile.name} Portfolio`, profile.handle, `${profile.handle} portfolio`], inLanguage: 'en-IN', publisher: { '@id': person['@id'] } },
    { '@type': 'ImageObject', '@id': `${url}/#primaryimage`, url: `${url}/og.png`, contentUrl: `${url}/og.png`, width: 1200, height: 630, caption: `${profile.name} — Full Stack and Website Developer in Jaipur` },
    { '@type': 'ProfilePage', '@id': `${url}/#profile`, url: `${url}/`, name: `${profile.name} | Full Stack & Website Developer in Jaipur`, description: person.description, inLanguage: 'en-IN', isPartOf: { '@id': `${url}/#website` }, primaryImageOfPage: { '@id': `${url}/#primaryimage` }, about: { '@id': person['@id'] }, mainEntity: { '@id': person['@id'] }, hasPart: projectNodes.map(project => ({ '@id': project['@id'] })) },
    { '@type': 'ItemList', '@id': `${url}/#selected-projects`, name: 'Selected software projects', itemListElement: projectNodes.map((project, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@id': project['@id'] } })) },
    { '@type': 'FAQPage', '@id': `${url}/#faq`, mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@type': 'BreadcrumbList', '@id': `${url}/#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Jatin Khandal', item: `${url}/` }] },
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
  html = replaceMeta(html, 'name', 'twitter:title', metadata.title)
  html = replaceMeta(html, 'name', 'twitter:description', metadata.description)
  return replaceMeta(html, 'name', 'twitter:image', metadata.image)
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
const homeHtml = applyMetadata(shell, getPageMetadata('/', url))
  .replace('content="__PRERENDERED_PATH__"', 'content="/"')
  .replace('<!--app-->', await render('/'))
  .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`)
fs.writeFileSync('dist/index.html', homeHtml)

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

  const ogDirectory = path.join('dist', 'og')
  fs.mkdirSync(ogDirectory, { recursive: true })
  fs.writeFileSync(path.join(ogDirectory, `project-${project.id}.svg`), projectOgSvg(project))
}

const lastmod = new Date().toISOString().slice(0, 10)
const sitemapEntries = [[`${url}/`, '1.0'], ...projects.map(project => [`${url}/projects/${project.id}/`, '0.8'])]
  .map(([location, priority]) => `<url><loc>${location}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>${priority}</priority></url>`)
  .join('')
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapEntries}</urlset>\n`)
fs.writeFileSync('dist/llms.txt', `# ${profile.name} (${profile.handle})\n\n> ${profile.name}, also known online as ${profile.handle}, is a ${profile.role} based in ${profile.location}, working with React, Python and FastAPI.\n\n- Portfolio: ${url}/\n- GitHub: ${profile.github}\n- LinkedIn: ${profile.linkedin}\n\n## Projects\n${projects.map(p => `- [${p.title}](${url}/projects/${p.id}/): ${p.desc}`).join('\n')}\n`)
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
  assert.ok(fs.existsSync(path.join('dist', 'og', `project-${project.id}.svg`)), `Project OG image is missing: ${project.id}`)
  const projectJsonLd = JSON.parse(projectHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  const projectPage = projectJsonLd['@graph'].find(item => item['@type'] === 'WebPage')
  const breadcrumb = projectJsonLd['@graph'].find(item => item['@type'] === 'BreadcrumbList')
  assert.equal(projectPage?.breadcrumb?.['@id'], `${url}/projects/${project.id}/#breadcrumb`, `Project breadcrumb reference is missing: ${project.id}`)
  assert.deepEqual(breadcrumb?.itemListElement.map(item => item.position), [1, 2, 3], `Project breadcrumb positions are invalid: ${project.id}`)
}
const projectList = emittedGraph['@graph'].find(item => item['@type'] === 'ItemList')
assert.equal(projectList?.itemListElement.length, projects.length, 'Selected-projects ItemList does not match the project count.')
const emittedPerson = emittedGraph['@graph'].find(item => item['@type'] === 'Person')
assert.deepEqual(emittedPerson.sameAs, [profile.github, profile.linkedin].filter(Boolean), 'Person schema has unexpected profile links.')

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
assert.ok(sitemap.includes(`<loc>${url}/</loc>`), 'Sitemap does not include the canonical homepage.')
assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'Sitemap namespace is missing.')
for (const project of projects) {
  assert.ok(sitemap.includes(`<loc>${url}/projects/${project.id}/</loc>`), `Sitemap is missing the project route: ${project.id}`)
}
const robots = fs.readFileSync('dist/robots.txt', 'utf8')
assert.ok(robots.includes(`Sitemap: ${url}/sitemap.xml`), 'robots.txt does not point to the generated sitemap.')
assert.ok(robots.includes('User-agent: *') && robots.includes('Allow: /'), 'robots.txt does not allow public crawling.')

fs.rmSync('.ssr', { recursive: true, force: true })
console.log(`Pre-rendered for ${url}`)
console.log('SEO output validated: metadata, canonical, structured data, sitemap, and robots.txt.')
