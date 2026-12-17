import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminReady, cookieName } from '@/server/admin-auth'
import { siteOrigin } from '@/server/site-origin'
import Dashboard from './dashboard'
import './admin.css'

export const metadata = {
  title: 'Enquiry inbox',
  robots: { index: false, follow: false },
}

export default async function Admin() {
  const host = (await headers()).get('host')?.toLowerCase().split(':')[0]
  // Move the page before sign-in. Never redirect a POST or forward credentials.
  if (
    host === 'olyss.netlify.app' &&
    (siteOrigin === 'https://www.olyss.ai' || siteOrigin === 'https://olyss.ai')
  ) {
    redirect(siteOrigin + '/admin')
  }
  const signedOut = adminReady && !(await cookies()).has(cookieName)
  return <Dashboard signedOut={signedOut} />
}
