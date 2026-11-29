// Runs after `vite build`: pre-renders the React app into dist/index.html (so Google reads real HTML),
// injects JSON-LD structured data, and writes sitemap.xml + robots.txt for the final site URL.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { render } from '../.ssr/entry-server.js'
import { profile, stack, education, projects } from '../src/data.js'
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
  '@type': 'Person', '@id': `${url}/#person`, name: profile.name, alternateName: profile.handle, url,
  jobTitle: 'Full Stack Developer',
  description: `${profile.name} is a full stack and website developer in Jaipur, Rajasthan, building modern web apps with Python, React and FastAPI, with a focus on AI and machine learning.`,
  address: { '@type': 'PostalAddress', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', addressCountry: 'IN' },
  affiliation: { '@type': 'CollegeOrUniversity', name: education.school.split(',')[0] },
  knowsAbout: [...stack, 'Full-stack development', 'Website development', 'Web application development', 'Software engineering', 'REST APIs', 'Artificial intelligence', 'Machine learning'],
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
  ...(realEmail && { email: profile.email }),
}
const projectNodes = projects.map(project => ({
  '@type': 'CreativeWork',
  '@id': `${url}/#project-${project.id}`,
  name: project.title,
  description: project.desc,
  url: `${url}/#project-${project.id}`,
  creator: { '@id': person['@id'] },
  isPartOf: { '@id': `${url}/#website` },
  inLanguage: 'en-IN',
  keywords: project.tags,
}))
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${url}/#website`, url: `${url}/`, name: profile.name, alternateName: `${profile.name} Portfolio`, inLanguage: 'en-IN', publisher: { '@id': person['@id'] } },
    { '@type': 'ProfilePage', '@id': `${url}/#profile`, url: `${url}/`, name: `${profile.name} | Full Stack & Website Developer in Jaipur`, description: person.description, inLanguage: 'en-IN', isPartOf: { '@id': `${url}/#website` }, about: { '@id': person['@id'] }, mainEntity: { '@id': person['@id'] }, hasPart: projectNodes.map(project => ({ '@id': project['@id'] })) },
    { '@type': 'ItemList', '@id': `${url}/#selected-projects`, name: 'Selected software projects', itemListElement: projectNodes.map((project, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@id': project['@id'] } })) },
    ...projectNodes,
    person,
  ],
}
let html = fs.readFileSync('dist/index.html', 'utf8')
html = html.replaceAll('__SITE_URL__', url)
  .replace('<!--app-->', render())
  .replace('<!--jsonld-->', `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`)
fs.writeFileSync('dist/index.html', html)
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc></url></urlset>\n`)
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`)

const builtHtml = fs.readFileSync('dist/index.html', 'utf8')
const titleCount = (builtHtml.match(/<title>/g) || []).length
const descriptionCount = (builtHtml.match(/<meta name="description"/g) || []).length
const canonicalCount = (builtHtml.match(/<link rel="canonical"/g) || []).length
assert.equal(titleCount, 1, 'Expected exactly one page title.')
assert.equal(descriptionCount, 1, 'Expected exactly one meta description.')
assert.equal(canonicalCount, 1, 'Expected exactly one canonical URL.')
assert.ok(builtHtml.includes('<title>Jatin Khandal | Full Stack &amp; Website Developer in Jaipur</title>'), 'Homepage title does not target the name, role, and location.')
assert.ok(/<meta name="description" content="[^"]*Jatin Khandal is a full stack and website developer in Jaipur/i.test(builtHtml), 'Meta description does not naturally include the name, role, and location.')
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
const emittedProjects = emittedGraph['@graph'].filter(item => item['@type'] === 'CreativeWork')
assert.equal(emittedProjects.length, projects.length, 'CreativeWork schema does not match the visible project count.')
for (const project of projects) {
  const projectNode = emittedProjects.find(item => item['@id'] === `${url}/#project-${project.id}`)
  assert.ok(projectNode, `CreativeWork schema is missing for project: ${project.id}`)
  assert.ok(elementIds.has(`project-${project.id}`), `Project schema has no matching visible section: ${project.id}`)
}
const projectList = emittedGraph['@graph'].find(item => item['@type'] === 'ItemList')
assert.equal(projectList?.itemListElement.length, projects.length, 'Selected-projects ItemList does not match the project count.')
const emittedPerson = emittedGraph['@graph'].find(item => item['@type'] === 'Person')
assert.deepEqual(emittedPerson.sameAs, [profile.github, profile.linkedin].filter(Boolean), 'Person schema has unexpected profile links.')

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
assert.ok(sitemap.includes(`<loc>${url}/</loc>`), 'Sitemap does not include the canonical homepage.')
assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'Sitemap namespace is missing.')
const robots = fs.readFileSync('dist/robots.txt', 'utf8')
assert.ok(robots.includes(`Sitemap: ${url}/sitemap.xml`), 'robots.txt does not point to the generated sitemap.')
assert.ok(robots.includes('User-agent: *') && robots.includes('Allow: /'), 'robots.txt does not allow public crawling.')

fs.rmSync('.ssr', { recursive: true, force: true })
console.log(`Pre-rendered for ${url}`)
console.log('SEO output validated: metadata, canonical, structured data, sitemap, and robots.txt.')
