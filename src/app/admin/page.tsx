import Dashboard from './dashboard'
import './admin.css'

export const metadata = {
  title: 'Enquiry inbox',
  robots: { index: false, follow: false },
}

export default function Admin() {
  return <Dashboard />
}
