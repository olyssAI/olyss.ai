import { contextOf, Query } from '@/model'
import Form from './form'
import { Core } from '@/system'
import './contact.css'
export const metadata = {
  title: 'Project enquiry',
  description: 'Discuss a custom AI system for your customers, operations or physical environment.',
  alternates: { canonical: '/contact' },
}
export default async function Page({ searchParams }: { searchParams: Query }) {
  return (
    <div className="wrap contact">
      <div className="pitch">
        <div className="crumb">Contact　/　Project enquiry</div>
        <h1>
          What should
          <br />
          we build<span className="blue">?</span>
        </h1>
        <p>Tell us what your system should understand and do.</p>
      </div>
      <Form initial={contextOf((await searchParams).context)} />
      <div className="contactCore dots">
        <div>
          <Core />
        </div>
      </div>
    </div>
  )
}
