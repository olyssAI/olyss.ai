import { Industries, Studio } from '@/industries'
import { Rows } from '@/products'
import { Action } from '@/shell'
import System from '@/system'
import { Query } from '@/model'
export const metadata = { alternates: { canonical: '/' } }
export default async function Home({ searchParams }: { searchParams: Query }) {
  const q = await searchParams
  return (
    <>
      <System auto={q.play === '1'} />
      <div className="wrap">
        <Industries industry={q.industry} />
        <section className="previews" id="products">
          <div>
            <h2>Products & services.</h2>
            <Action href="/products">View all products</Action>
          </div>
          <Rows />
        </section>
      </div>
      <Studio />
    </>
  )
}
