import { modules } from '@/model'
import { products } from '@/products'
import { siteOrigin } from '@/server/site-origin'
export default function sitemap() {
  return [
    '/',
    '/modules',
    ...modules.map((m) => '/modules/' + m[0]),
    '/products',
    ...products.map((p) => '/products/' + p.id),
    '/contact',
    '/privacy',
  ].map((path) => ({ url: new URL(path, siteOrigin || 'http://localhost:3000').href }))
}
