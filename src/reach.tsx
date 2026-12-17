'use client'
import { useState } from 'react'
import { Check, ArrowRight, RotateCcw } from 'lucide-react'
import { Selector } from './selector'
import { Trend } from './product-art'
import { Action } from './shell'

const sources = [
  ['Shopify', 'Read product details, variants and availability from a connected Shopify catalogue.'],
  [
    'Store website',
    'Review public product pages and compare visible details with structured product data.',
  ],
  ['WooCommerce', 'Map products, variations and stock from an authorized WooCommerce store.'],
  ['Product feed', 'Import a CSV or XML catalogue from another store and check the mapped fields.'],
]
const channels = ['ChatGPT', 'Claude', 'Gemini']
const products = [
  {
    name: 'Trail daypack',
    query: 'Which lightweight 20 L backpacks fit a weekend hike?',
    title: 'Trail daypack',
    revised: 'Trail daypack · 20 L · 640 g',
    missing: 'Capacity and weight',
    tip: 'Add the verified capacity and empty weight to the title and specifications so shoppers can compare packs by size.',
    history: [
      [20, 25, 25, 40, 35, 50],
      [10, 20, 25, 20, 30, 35],
      [20, 20, 40, 30, 45, 40],
    ],
  },
  {
    name: 'Linen shirt',
    query: 'Where can I find a navy linen shirt in medium?',
    title: 'Linen shirt · Navy',
    revised: 'Linen shirt · Navy · M · In stock',
    missing: 'Size and stock',
    tip: 'List available sizes and keep stock current for each colour so a search for navy in medium has a matching variant.',
    history: [
      [25, 30, 20, 30, 35, 40],
      [15, 30, 20, 25, 30, 45],
      [5, 10, 15, 20, 20, 30],
    ],
  },
  {
    name: 'Pour-over kettle',
    query: 'What electric kettles have temperature control and a gooseneck spout?',
    title: 'Electric kettle',
    revised: 'Gooseneck kettle · Adjustable 60–100 °C',
    missing: 'Spout and temperature range',
    tip: 'Specify the spout shape and adjustable temperature range in both the product description and the specification table.',
    history: [
      [40, 50, 45, 50, 55, 60],
      [35, 40, 30, 40, 40, 50],
      [40, 45, 50, 45, 60, 70],
    ],
  },
]
export function Reach() {
  const [source, chooseSource] = useState(0),
    [product, chooseProduct] = useState(0),
    [channel, chooseChannel] = useState(0),
    [edits, apply] = useState<string[]>([])
  const item = products[product],
    series = item.history[channel],
    last = series[series.length - 1],
    change = last - series[0]
  const key = source + '-' + product
  const edited = edits.includes(key)
  return (
    <div className="reachLayout">
      <div className="question">
        <h2>Can shoppers find your products in AI search?</h2>
        <p>
          Connect Shopify, your website or a product feed. See which shopping questions bring up your
          products in ChatGPT, Claude and other AI assistants. Get specific suggestions for improving your
          listings.
        </p>
        <div className="reachSource">
          <div className="mono blue">01　/　Sample catalogue</div>
          <div className="reachSelect">
            <Selector
              label="Store source"
              options={sources.map((x) => x[0])}
              value={source}
              change={chooseSource}
            />
            <Selector
              label="Sample product"
              options={products.map((x) => x.name)}
              value={product}
              change={chooseProduct}
            />
          </div>
          <p>{sources[source][1]}</p>
        </div>
        <Action href="/contact?context=reach">Discuss Olyss Reach</Action>
      </div>
      <section className="reachReport">
        <div className="reachTitle mono blue">
          02　/　AI visibility <span className="tag">SIMULATION</span>
        </div>
        <div className="reachTabs" role="group" aria-label="AI search assistant">
          {channels.map((v, i) => (
            <button key={v} aria-pressed={channel === i} onClick={() => chooseChannel(i)}>
              {v}
            </button>
          ))}
        </div>
        <div key={product + '-' + channel} className="visibility">
          <div className="reachScore">
            <strong>{last}%</strong>
            <div>
              {last / 5} of 20 sample answers mention this product.
              <small>+{change} percentage points over six weeks</small>
            </div>
          </div>
          <Trend
            series={series}
            description={
              'Simulated weekly mention rates for ' +
              item.name +
              ' on ' +
              channels[channel] +
              '. ' +
              series.join('%, ') +
              '%'
            }
          />
          <div className="reachAxis">
            {series.map((n, i) => (
              <span key={i}>
                W{i + 1} · {n}%
              </span>
            ))}
          </div>
        </div>
        <p className="query">“{item.query}”</p>
        <div className="reachTitle mono blue">03　/　Listing suggestion</div>
        <div className="listing" aria-live="polite">
          <strong>
            {edited ? (
              <>
                <Check /> Sample updated
              </>
            ) : (
              item.missing
            )}
          </strong>
          <p>
            {edited
              ? 'The two missing details are now in the sample listing. Recheck the same questions over time to measure any change.'
              : item.tip}
          </p>
          <div className="listingTitle">{edited ? item.revised : item.title}</div>
          <button
            onClick={() => apply((prev) => (edited ? prev.filter((v) => v !== key) : [...prev, key]))}
          >
            {edited ? 'Undo sample edit' : 'Preview suggested edit'}
            {edited ? <RotateCcw /> : <ArrowRight />}
          </button>
        </div>
      </section>
    </div>
  )
}
