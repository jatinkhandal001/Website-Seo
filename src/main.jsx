import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'
import App from './App'
import SmoothScroll from './components/SmoothScroll'
import './index.css'
const root = document.getElementById('root')
// Production HTML is pre-rendered (see scripts/postbuild.mjs), so hydrate it. Dev server renders fresh.
const app = <StrictMode><SmoothScroll><App /></SmoothScroll></StrictMode>
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
