# Jatin Khandal portfolio

React + Vite portfolio with statically pre-rendered homepage and project case studies. The project detail routes are served as individual HTML files, with unique canonical URLs, metadata, structured data, and Open Graph artwork.

## Requirements

- Node.js 22 or later, below 25 (`.nvmrc` selects Node 22)
- npm

## Run locally

```sh
npm ci
npm run dev
npm run build
npm run preview
npm run lint
npm test
```

`npm test` builds the site and runs the Playwright smoke tests against Vite Preview. Install the Playwright browser once with `npx playwright install chromium` if it is not already available.

Content lives in `src/data.js`; project slugs and media paths are mapped in `src/data/projectsData.js`. Styles and design tokens are in `src/index.css`. The homepage sections and route pages are modular under `src/sections/`, `src/components/`, and `src/pages/`.

The Three.js library is imported only when the technology scene is supported and visible. Lenis smooth scrolling is initialized later on capable desktop devices; native scrolling remains the default.

## SEO and deployment

The build pre-renders `/`, every `/projects/:slug/` route, and every `/notes/:slug/` route. `scripts/postbuild.mjs` emits route-specific metadata and structured data, 1200×630 PNG project share cards, `sitemap.xml`, and `robots.txt`. Vercel serves the generated routes directly; unknown URLs use the real `404.html` response.

Before deploying:

1. The canonical production origin is `https://jatinkhandal.vercel.app`, configured in `src/site.js`; pre-rendering always uses that value.
2. Verify public email, profile, and resume URLs in `src/data.js`. Add project repository or demo URLs only when those public links are available.
3. Add a real portrait at `public/jatin-khandal.webp` to show it on the homepage and include it in Person structured data. Confirm the TODO-marked details in each engineering note before publishing definitive technical guidance.
4. Check the homepage, each project and note page, `/robots.txt`, `/sitemap.xml`, and the host's 404 response.
5. Add the deployed domain to Google Search Console and Bing Webmaster Tools, verify ownership, and submit the sitemap.

Search engines and social platforms control indexing and preview behavior; metadata and sitemap submission do not guarantee rankings or indexing.
