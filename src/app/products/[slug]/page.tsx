import { notFound } from 'next/navigation'
import { products, Detail, dispatch } from '@/products'
import Link from 'next/link'
import { Reach } from '@/reach'
import Form from '@/app/contact/form'
import '@/app/contact/contact.css'
import './offerings.css'
type Props = { params: Promise<{ slug: string }> }
async function item({ params }: Props) {
  const { slug } = await params
  return [...products, dispatch].find((p) => p.id === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await item(props)
  return { title: p.name, description: p.copy, alternates: { canonical: '/products/' + p.id } }
}
export default async function Page(props: Props) {
  const p = await item(props)
  const service = p.id === 'services'
  if (!service && p.id !== 'reach') return <Detail item={p} />
  const notes = service
    ? [
        [
          'What to share',
          'Tell us who will use the system, what they need to do and which tools you already use. A rough idea is enough to start.',
        ],
        [
          'What we can build',
          'A standalone AI product, a feature inside your app, an agent connected to your business software or an intelligent system for a physical environment.',
        ],
      ]
    : [
        [
          'How visibility is measured',
          'The proposed platform would check a consistent set of shopping questions over time. The mention rate is the share of sampled answers that include a product.',
        ],
        [
          'What sellers control',
          'Review product facts and approve changes before publishing. The demo uses fictional listings and answers. It never connects to a store or an AI provider. Recommendations and placement are never guaranteed.',
        ],
      ]
  return (
    <>
      <article className="wrap detail">
        <div className="crumb">
          <Link href="/products">Products</Link>　/　{p.crumb}
        </div>
        <div className="productTitle">
          <h1>
            {p.name}
            <span className="blue">.</span>
          </h1>
          <span className="mono blue">{service ? 'SERVICE' : 'CONCEPT'}</span>
        </div>
        {service ? (
          <div className="serviceLayout">
            <div className="question">
              <h2>What would you like to build?</h2>
              <p>
                From a first idea to a working product, our engineers can build a custom AI system or
                bring AI into software you already use.
              </p>
              <ol>
                {[
                  [
                    'Define the problem',
                    'Identify the people, decisions and data involved. Agree on how to measure success.',
                  ],
                  [
                    'Test a prototype',
                    'Try the most important interaction with a realistic example and refine it with your team.',
                  ],
                  [
                    'Build and integrate',
                    'Connect your systems, set permissions and human review points, then test and deploy.',
                  ],
                ].map(([title, copy], i) => (
                  <li key={title}>
                    <span className="mono blue">0{i + 1}</span>
                    <div>
                      <b>{title}</b>
                      <p>{copy}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <Form initial="services" />
          </div>
        ) : (
          <Reach />
        )}
      </article>
      <section className="notes">
        <div className="wrap">
          {notes.map(([title, copy]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
