export default function robots() {
  const origin = process.env.SITE_ORIGIN
  return {
    rules: { userAgent: '*', disallow: origin ? '/api/' : '/' },
    sitemap: origin ? new URL('/sitemap.xml', origin).href : undefined,
  }
}
