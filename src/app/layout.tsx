import './global.css'
import './selector.css'
import './editorial.css'
import './reading.css'
import { Shell } from '@/shell'
import { siteOrigin } from '@/server/site-origin'
import type { Metadata } from 'next'
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin || 'http://localhost:3000'),
  title: { default: 'Olyss — Intelligence. Connected to everything.', template: '%s — Olyss' },
  description:
    'Olyss is an AI engineering company developing computer vision, voice agents, autonomous agents, business automation and physical AI.',
  robots: { index: !!siteOrigin && process.env.NODE_ENV === 'production', follow: true },
  openGraph: { siteName: 'Olyss', type: 'website', images: ['/media/core.webp'] },
}
export const viewport = { viewportFit: 'cover' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {['Inter-Bold', 'DMSans-Regular', 'DMSans-Bold', 'DMMono-Regular'].map((f) => (
          <link
            key={f}
            rel="preload"
            href={'/fonts/' + f + '.woff'}
            as="font"
            type="font/woff"
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
