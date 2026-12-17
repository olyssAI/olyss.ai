import { siteOrigin } from '@/server/site-origin'
export default function robots() {
  return {
    rules: { userAgent: '*', disallow: siteOrigin ? '/api/' : '/' },
    sitemap: siteOrigin ? new URL('/sitemap.xml', siteOrigin).href : undefined,
  }
}
