import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './index.css'
const root = document.getElementById('root')
// Production HTML is pre-rendered (see scripts/postbuild.mjs), so hydrate it. Dev server renders fresh.
if (root.firstElementChild) hydrateRoot(root, <StrictMode><App /></StrictMode>)
else createRoot(root).render(<StrictMode><App /></StrictMode>)
