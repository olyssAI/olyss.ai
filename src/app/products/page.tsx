import Link from 'next/link'
import { Dock, Action } from '@/shell'
import { Rows, products } from '@/products'
import { Query } from '@/model'
export const metadata = {
  title: 'Products',
  description:
    'Explore Olyss Vision, Reception and Reach, or work with our engineers on a custom AI product or integration.',
  alternates: { canonical: '/products' },
}
export default async function Catalogue({ searchParams }: { searchParams: Query }) {
  const tabs = ['All', 'Retail', 'Hospitality', 'Operations', 'E-commerce', 'Services'],
    filter = (await searchParams).filter
  const active = tabs.find((v) => v.toLowerCase() === filter) || 'All'
  const list = products.filter((p) => active === 'All' || p.category.includes(active.toLowerCase()))
  return (
    <div className="wrap">
      <section className="catalogue">
        <div className="crumb">
          <Link href="/">System</Link> / Products
        </div>
        <h1>
          Products<span className="blue">.</span>
        </h1>
        <p>Explore AI product concepts and custom engineering services.</p>
        <Action href={'/products/' + list[0].id}>
          {list[0].id === 'services' ? 'Explore services' : 'View concept'}
        </Action>
        <nav className="tabs" aria-label="Product filters">
          {tabs.map((name, i) => (
            <Link
              key={name}
              aria-current={name === active ? 'true' : undefined}
              href={i ? '/products?filter=' + name.toLowerCase() : '/products'}
              scroll={false}
            >
              {name}
            </Link>
          ))}
        </nav>
        <Rows list={list} />
      </section>
      <Dock />
    </div>
  )
}
