import { expect, test } from '@playwright/test'

test('pre-rendered homepage hydrates and project navigation returns to its anchor', async ({ page }) => {
  const errors = []
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', error => errors.push(error.message))

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Jatin Khandal' })).toBeVisible()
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
  expect(html).toContain('og/project-truck.svg')
  expect(html).toContain('<nav class="project-breadcrumb" aria-label="Breadcrumb">')
  expect(html).toContain('<li aria-current="page">Truck Management System</li>')
})

test('unknown client-side route presents a noindex not-found page', async ({ page }) => {
  await page.goto('/not-a-real-page/')
  await expect(page.getByRole('heading', { level: 1, name: 'This page isn’t in the collection.' })).toBeVisible()
  await expect(page).toHaveTitle('Page not found | Jatin Khandal')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
})
