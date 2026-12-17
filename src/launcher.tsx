'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { ProductArt } from './product-art'
import { contexts, modules } from './model'
import { Action } from './shell'
import { Lab } from './media'
const entries = [...modules, ['products', 'Products', '', '', 'Products and services']]
const previews = [
  [
    'Customer intelligence',
    'What brings guests back?',
    'Follow a café visit from arrival to a personalized offer and see how it changes the day’s results.',
  ],
  [
    'Voice agents',
    'How can a voice agent help?',
    'Try calls about orders, sales, appointments, support and reservations.',
  ],
  [
    'Real estate',
    'Which homes match?',
    'Turn a WhatsApp enquiry into a shortlist, a viewing and a follow-up.',
  ],
  [
    'Lead management',
    'Where should a lead go?',
    'Change qualification rules and follow a lead from Facebook into the CRM.',
  ],
  [
    'Industrial systems',
    'How does a machine decide?',
    'Simulate a robot sorting goods, navigating aisles or inspecting parts.',
  ],
  [
    'Products',
    'Products and services.',
    'Explore Vision, Reception and Reach, or bring us your own AI idea.',
  ],
]
const url = (id: string) => (id === 'products' ? '/products' : '/modules/' + id)
function Preview({ index: i, inline = false }: { index: number; inline?: boolean }) {
  const [id, name] = entries[i],
    [task, heading, copy] = previews[i]
  return (
    <div className="preview" key={id}>
      <div className="crumb">Preview　 /　 {task}</div>
      <Link
        className="peek"
        aria-label={'Explore ' + name}
        href={url(id)}
        data-olyss-part={!inline ? 'launcher-media' : undefined}
      >
        {i === 0 ? (
          <img className="journeyPreview" src="/media/arrival.webp" alt="Guest entering a café" />
        ) : i === 1 ? (
          <>
            <img src="/media/wave.webp" alt="" />
            <b>Caller　 Do you have a slot on Friday?</b>
          </>
        ) : i === 2 ? (
          <>
            <div className="mini">
              RIYADH
              <br />
              2 beds
              <br />
              80K SAR
            </div>
            <img src="/media/cube.webp" alt="Sales agent" />
          </>
        ) : i === 3 ? (
          <>
            <div className="mini">
              Facebook
              <br />
              Lead
            </div>
            <b>
              ↗ WhatsApp
              <br />
              <br />↘ Sales CRM
            </b>
          </>
        ) : i === 4 ? (
          <Lab />
        ) : (
          <div className="miniList">
            {(['vision', 'reception', 'reach', 'services'] as const).map((n) => (
              <div key={n}>
                <span className="miniArt">
                  <ProductArt id={n} />
                </span>
                {contexts[n]}
              </div>
            ))}
          </div>
        )}
      </Link>
      <h2>{heading}</h2>
      <p>{copy}</p>
      <Action href={url(id)}>Open {name}</Action>
    </div>
  )
}
export default function Launcher() {
  const [index, set] = useState(0),
    [expanded, toggle] = useState(-1)
  return (
    <article className="wrap launcher">
      <div className="crumb">
        <Link href="/">System</Link>　 /　 Modules
      </div>
      <h1>
        Explore modules<span className="blue">.</span>
      </h1>
      <p>Choose a task to see how Olyss would handle it.</p>
      <div className="choicesGrid">
        <div>
          {entries.map(([id, name, , , task], i) => (
            <div key={id}>
              <div
                className={'option ' + (index === i ? 'current' : '')}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') set(i)
                }}
              >
                <Link href={url(id)} onFocus={() => set(i)}>
                  <span className="mono">0{i + 1}</span>
                  <b>{name}</b>
                  <span>{task}</span>
                  <ArrowUpRight />
                </Link>
                <button
                  aria-expanded={expanded === i}
                  onClick={() => toggle(expanded === i ? -1 : i)}
                  aria-label={'Preview ' + name}
                  className="phone"
                >
                  <ChevronDown />
                </button>
              </div>
              {expanded === i && (
                <div className="phone">
                  <Preview inline index={i} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="desk">
          <Preview index={index} />
        </div>
      </div>
    </article>
  )
}
