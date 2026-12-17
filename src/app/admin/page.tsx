import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminReady, cookieName } from '@/server/admin-auth'
import Dashboard from './dashboard'
import './admin.css'

export const metadata = {
  title: 'Enquiry inbox',
  robots: { index: false, follow: false },
}

export default async function Admin() {
  const host = (await headers()).get('host')?.toLowerCase().split(':')[0]
  const origin = process.env.SITE_ORIGIN?.trim().replace(/\/$/, '')
  // Move the page before sign-in. Never redirect a POST or forward credentials.
  if (
    host === 'olyss.netlify.app' &&
    (origin === 'https://www.olyss.ai' || origin === 'https://olyss.ai')
  ) {
    redirect(origin + '/admin')
  }
  const signedOut = adminReady && !(await cookies()).has(cookieName)
  return <Dashboard signedOut={signedOut} />
}
