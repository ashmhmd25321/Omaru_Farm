#!/usr/bin/env node
/**
 * After Vite build, write per-route HTML shells with unique title/canonical/OG tags
 * so crawlers see correct meta without waiting for the SPA JS.
 *
 * nginx try_files $uri $uri/ /index.html will serve /stay/index.html for /stay.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dist = join(__dirname, '..', 'dist')
const indexPath = join(dist, 'index.html')

if (!existsSync(indexPath)) {
  console.error('prerender-meta: dist/index.html missing — run vite build first')
  process.exit(1)
}

const OG = 'https://omarufarms.com.au/images/farm/optimized/og-share.jpg'
const TODAY = new Date().toISOString().slice(0, 10)

const routes = [
  {
    path: '/',
    title: 'Omaru Farm | Farm-to-Table Dining, Stays & Store on Phillip Island',
    description:
      "Omaru means 'a beautiful view' — farm-to-table dining, cabin stays, and a premium farm store on Phillip Island, just 5 minutes from the Penguin Parade.",
  },
  {
    path: '/cafe',
    title: 'Café Omaru | Farm-to-Table Dining on Phillip Island',
    description:
      'Sri Lankan flavours meet Phillip Island charm at Café Omaru. Lunch and dinner only — no breakfast. Open Thu–Sun. Dog friendly.',
  },
  {
    path: '/stay',
    title: 'Stay at Omaru Farm | On-Farm Cabins & Phillip Island Holiday Homes',
    description:
      'Self-contained cabins on Omaru Farm, plus separate holiday homes on Phillip Island. Farm stays, dark skies, and easy access to the Penguin Parade.',
  },
  {
    path: '/store',
    title: 'Farm Store | Omaru — Organic, Homemade Pantry Goods',
    description:
      'Organic, homemade pickles, herbs & spices, chutneys and pantry favourites — year-round production from Omaru Farm, Phillip Island.',
  },
  {
    path: '/book',
    title: 'Book Now | Omaru Farm',
    description:
      'Book a café table or farm stay directly on the Omaru Farm website — check availability and complete your booking online.',
  },
  {
    path: '/about',
    title: 'About | Omaru Farm',
    description:
      'Discover the story of Omaru Farm — a premium farm-to-table destination rooted in sustainability, heritage, and breathtaking views on Phillip Island.',
  },
  {
    path: '/contact',
    title: 'Contact | Omaru Farm · Phillip Island',
    description:
      'Get in touch with Omaru Farm for group bookings, weddings, events, functions, café bookings, farm stays and store enquiries.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | Omaru Farm',
    description:
      'How Omaru Farm collects, uses, discloses and protects personal information across our website, store, café and holiday accommodation.',
  },
  {
    path: '/terms',
    title: 'Terms of Use & Conditions | Omaru Farm',
    description:
      'Terms of use and conditions for Omaru Farm online orders, farm stay and holiday accommodation bookings, café reservations and website use.',
  },
]

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

function injectMeta(html, route) {
  const canonical =
    route.path === '/' ? 'https://omarufarms.com.au/' : `https://omarufarms.com.au${route.path}`
  const title = escapeHtml(route.title)
  const description = escapeHtml(route.description)

  let out = html
  out = out.replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${description}" />`,
  )
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonical}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonical}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${title}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${description}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${OG}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${title}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${description}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${OG}" />`,
  )
  return out
}

const baseHtml = readFileSync(indexPath, 'utf8')

// Refresh home shell too (OG image + hours already in source index.html)
writeFileSync(indexPath, injectMeta(baseHtml, routes[0]))

for (const route of routes) {
  if (route.path === '/') continue
  const dir = join(dist, route.path.replace(/^\//, ''))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), injectMeta(baseHtml, route))
  console.log(`prerender-meta: ${route.path}/index.html`)
}

// Refresh sitemap lastmod dates in dist (and keep privacy)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${r.path === '/' ? 'https://omarufarms.com.au/' : `https://omarufarms.com.au${r.path}`}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${['/privacy', '/terms'].includes(r.path) ? 'yearly' : r.path === '/' ? 'weekly' : 'weekly'}</changefreq>
    <priority>${r.path === '/' ? '1.0' : ['/cafe', '/stay', '/store'].includes(r.path) ? '0.9' : ['/book'].includes(r.path) ? '0.8' : ['/privacy', '/terms'].includes(r.path) ? '0.3' : '0.7'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
console.log('prerender-meta: sitemap.xml refreshed')
