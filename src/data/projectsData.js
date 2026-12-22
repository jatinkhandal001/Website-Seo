import { projects as sourceProjects } from '../data.js'

export const projects = sourceProjects.map(project => ({
  ...project,
  slug: project.id,
  coverImage: null,
}))

export function getProjectBySlug(slug) {
  return projects.find(project => project.slug === slug)
}
