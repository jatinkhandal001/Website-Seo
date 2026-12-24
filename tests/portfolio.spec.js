import { expect, test } from '@playwright/test'

test('pre-rendered homepage hydrates and project navigation returns to its anchor', async ({ page }) => {
  const errors = []
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', error => errors.push(error.message))

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Jatin Khandal' })).toBeVisible()
  const highlights = page.getByRole('region', { name: 'Full-stack highlights' })
  await expect(highlights).toContainText('Featured projects in my portfolio')
  await expect(highlights).toContainText('Technologies in my full-stack toolkit')
  await expect(highlights).not.toContainText('F1 score')
  const otherPortfolio = page.getByRole('link', { name: 'Open other portfolio in a new tab' })
  await expect(otherPortfolio)
    .toHaveAttribute('href', 'https://jatinkhandal001.netlify.app/')
  await expect(otherPortfolio).toBeVisible()
  await expect(otherPortfolio).toHaveText('Other portfolio')
  await expect(page.locator('.hero-location-group .hero-portfolio-link + .hero-location'))
    .toContainText('Jaipur, Rajasthan, India')
  const themeToggle = page.getByRole('button', { name: 'Toggle light and dark theme' })
  await themeToggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await themeToggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('#work').scrollIntoViewIfNeeded()
  await page.getByRole('link', { name: 'Truck Management System' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Truck Management System' })).toBeVisible()
  await expect(page).toHaveTitle(/Truck Management System/)

  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Selected work' }).click()
  await expect(page).toHaveURL(/\/#work$/)
  await expect(page.locator('#work')).toBeVisible()
  expect(errors.filter(message => /hydration|React recovered|error #41[89]|error #422/.test(message))).toEqual([])
})

test('project route serves unique metadata and its prerendered case study', async ({ request }) => {
  const response = await request.get('/projects/truck/')
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(html).toContain('<title>Truck Management System | Jatin Khandal — Full Stack Developer</title>')
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  expect(new URL(canonical).pathname).toBe('/projects/truck/')
  expect(html).toContain('A logistics dashboard for managing trucks, dispatch and load assignments')
  expect(html).toContain('og/project-truck.png')
  expect(html).toContain('<meta name="twitter:image" content="https://jatinkhandal.vercel.app/og/project-truck.png"')
  expect(html).toContain('<nav class="project-breadcrumb" aria-label="Breadcrumb">')
  expect(html).toContain('<li aria-current="page">Truck Management System</li>')
})

test('engineering notes are prerendered with unique metadata and author schema', async ({ request }) => {
  const response = await request.get('/notes/deterministic-invoice-extraction/')
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(html).toContain('<title>Designing reliable invoice extraction without LLM overhead | Jatin Khandal</title>')
  expect(html).toContain('<link rel="canonical" href="https://jatinkhandal.vercel.app/notes/deterministic-invoice-extraction/"')
  expect(html).toContain('<meta property="og:url" content="https://jatinkhandal.vercel.app/notes/deterministic-invoice-extraction/"')
  expect(html).toContain('<meta name="twitter:title" content="Designing reliable invoice extraction without LLM overhead | Jatin Khandal"')
  expect(html).toContain('<h2>A deterministic mapping flow</h2>')
  expect(html).toContain('TODO: confirm before publishing')
  expect(html).toContain('By <a href="/"')

  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  expect(graph['@graph'].find(item => item['@type'] === 'BlogPosting').author.name).toBe('Jatin Khandal')
  expect(graph['@graph'].find(item => item['@type'] === 'BreadcrumbList').itemListElement.map(item => item.position)).toEqual([1, 2, 3])
})

test('home links to every engineering note with a descriptive link name', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Designing reliable invoice extraction without LLM overhead' })).toHaveAttribute('href', '/notes/deterministic-invoice-extraction/')
  await expect(page.getByRole('link', { name: 'Debugging React-to-FastAPI connectivity under strict CORS policies' })).toHaveAttribute('href', '/notes/react-fastapi-cors/')
})

test('homepage, project, and note content has ordered headings, named links, and image alt text', async ({ page }) => {
  for (const pathname of ['/', '/projects/truck/', '/notes/react-fastapi-cors/']) {
    await page.goto(pathname)
    const headingLevels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll(headings => (
      headings.map(heading => Number(heading.tagName.slice(1)))
    ))
    expect(headingLevels[0]).toBe(1)
    expect(headingLevels.filter(level => level === 1)).toHaveLength(1)
    expect(headingLevels.every((level, index) => index === 0 || level <= headingLevels[index - 1] + 1)).toBe(true)

    const unnamedLinks = await page.locator('a').evaluateAll(links => links
      .filter(link => !(
        link.getAttribute('aria-label')
        || link.getAttribute('aria-labelledby')
        || link.innerText.trim()
        || link.querySelector('img[alt]')?.getAttribute('alt')
      ))
      .map(link => link.outerHTML))
    expect(unnamedLinks).toEqual([])
    await expect(page.locator('img:not([alt])')).toHaveCount(0)
  }
})

test('unknown client-side route presents a noindex not-found page', async ({ page }) => {
  await page.goto('/not-a-real-page/')
  await expect(page.getByRole('heading', { level: 1, name: 'This page isn’t in the collection.' })).toBeVisible()
  await expect(page).toHaveTitle('Page not found | Jatin Khandal')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
})
