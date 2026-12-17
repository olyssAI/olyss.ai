import { notFound } from 'next/navigation'
import { siteOrigin } from '@/server/site-origin'
import { modules, limitOf, Query } from '@/model'
import Demo from '@/demos'
import Workspace from '@/workspace'
type Props = { params: Promise<{ slug: string }>; searchParams: Query }
async function item({ params }: Props) {
  const { slug } = await params
  return modules.find((m) => m[0] === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const [id, , title, description] = await item(props)
  return { title, description, alternates: { canonical: '/modules/' + id } }
}
export default async function Page(props: Props) {
  const [id] = await item(props),
    q = await props.searchParams
  const scenario =
    q.scenario === 'retail' && ['vision', 'automation'].includes(id)
      ? 'retail'
      : id === 'agents' && q.scenario === 'unmatched'
        ? 'unmatched'
        : ''
  const live = !!(
    siteOrigin &&
    process.env.VOICE_DEMO_ENABLED === 'true' &&
    process.env.OPENAI_API_KEY &&
    process.env.VOICE_MODEL
  )
  if (!scenario && !(q.scenario === 'pickup' && ['vision', 'agents', 'automation'].includes(id)))
    return (
      <Workspace
        key={id + q.scenario}
        id={id}
        initial={q.scenario || ''}
        live={live}
        slot={q.slot === '2' ? '2 PM' : q.slot === '10' ? '10 AM' : ''}
      />
    )
  return (
    <Demo
      key={id + scenario}
      id={id}
      scenario={scenario}
      limit={limitOf(q.limit)}
      live={live}
      slot={q.slot === '2' ? '2 PM' : q.slot === '10' ? '10 AM' : ''}
    />
  )
}
