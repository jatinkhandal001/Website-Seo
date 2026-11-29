import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'
import { preloadRouteModules, routes } from './router'
import './index.css'
const root = document.getElementById('root')

if (!root) throw new Error('The portfolio root element is missing.')

async function bootstrap() {
  const prerenderedPath = document.querySelector('meta[name="prerendered-path"]')?.content
  const canHydrate = root.hasChildNodes() && prerenderedPath === window.location.pathname
  if (!canHydrate) root.replaceChildren()
  if (canHydrate) await preloadRouteModules(window.location.pathname)

  const router = createBrowserRouter(routes)
  const app = <StrictMode><RouterProvider router={router} /></StrictMode>
  if (canHydrate) {
    hydrateRoot(root, app, {
      onRecoverableError(error, info) {
        console.error(`React recovered from a server-rendered markup mismatch.${info.componentStack}`, error)
      },
    })
  }
  else createRoot(root).render(app)
}

bootstrap().catch(error => {
  console.error('Unable to start the portfolio application.', error)
  root.replaceChildren(document.createTextNode('Unable to load the portfolio. Please refresh the page.'))
})
