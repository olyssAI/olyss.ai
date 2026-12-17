import { modules } from '@/model'
import { products } from '@/products'
export default function sitemap() {
  return [
    '/',
    '/modules',
    ...modules.map((m) => '/modules/' + m[0]),
    '/products',
    ...products.map((p) => '/products/' + p.id),
    '/contact',
    '/privacy',
  ].map((path) => ({ url: new URL(path, process.env.SITE_ORIGIN || 'http://localhost:3000').href }))
}
