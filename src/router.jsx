import { matchRoutes } from 'react-router-dom'
import RootLayout from './components/layout/RootLayout'
import PageLoader from './components/ui/PageLoader'

const routes = [
  {
    path: '/',
    Component: RootLayout,
    HydrateFallback: PageLoader,
    children: [
      {
        index: true,
        lazy: async () => {
          const { default: Component } = await import('./pages/HomePage')
          return { Component }
        },
      },
      {
        path: 'projects/:slug',
        lazy: async () => {
          const { default: Component } = await import('./pages/ProjectDetailPage')
          return { Component }
        },
      },
      {
        path: 'notes/:slug',
        lazy: async () => {
          const { default: Component } = await import('./pages/NotePage')
          return { Component }
        },
      },
      {
        path: '*',
        lazy: async () => {
          const { default: Component } = await import('./pages/NotFoundPage')
          return { Component }
        },
      },
    ],
  },
]

export async function preloadRouteModules(pathname) {
  const matches = matchRoutes(routes, pathname) || []
  await Promise.all(matches.map(async ({ route }) => {
    if (!route.lazy) return
    Object.assign(route, await route.lazy())
    delete route.lazy
  }))
}

export { routes }
