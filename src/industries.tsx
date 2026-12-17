'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Range, Switch, useSession, Brand, Action } from './shell'
import { Retail, Lab } from './media'
import { alertAt } from './model'
const tabs = ['Cafés', 'Retail', 'Clinics', 'Logistics']
const keys = ['cafes', 'retail', 'clinics', 'logistics']
const questions = [
  'What brings a guest back?',
  'When does a queue need another till?',
  'Can someone book after hours?',
  'Is this parcel in the right lane?',
]
const explanations = [
  'Compare anonymous footfall with an opt-in check-in and a personalized recommendation.',
  'Set a queue limit and see when a floor manager would get an alert.',
  'Choose a sample Friday appointment and try the receptionist.',
  'Compare the parcel’s location with its expected destination on the conveyor.',
]
export function Industries({ industry = 'retail' }: { industry?: string }) {
  const [tab, setTab] = useState(keys.includes(industry) ? keys.indexOf(industry) : 1),
    [limit, setLimit] = useState(5),
    [show, setShow] = useState(true),
    [zone, setZone] = useState(false),
    [slot, setSlot] = useState('10 AM')
  const { choose, record } = useSession()
  const href = [
    '/modules/vision?scenario=' + (!show ? 'anonymous' : zone ? 'preferences' : 'cafe'),
    '/modules/vision?scenario=retail&limit=' + limit,
    '/modules/voice?scenario=appointments&slot=' + slot.slice(0, 2).trim(),
    '/modules/physical-ai',
  ][tab]
  useEffect(() => {
    const update = () => {
      const key = new URLSearchParams(location.search).get('industry') || ''
      setTab(keys.includes(key) ? keys.indexOf(key) : 1)
    }
    window.addEventListener('popstate', update)
    return () => window.removeEventListener('popstate', update)
  }, [])
  useEffect(() => {
    const section = document.getElementById('use-cases')!
    const watch = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.3)
          choose((['vision', 'retail-queue', 'voice', 'physical-ai'] as const)[tab])
      },
      { threshold: 0.3 },
    )
    watch.observe(section)
    return () => watch.disconnect()
  }, [tab, choose])
  function select(i: number) {
    setTab(i)
    history.pushState(null, '', '/?industry=' + keys[i] + '#use-cases')
  }
  return (
    <section id="use-cases" className="industry">
      <div className="crumb">Use cases</div>
      <h2>Where would you use it?</h2>
      <div className="tabs" role="tablist" aria-label="Industry">
        {tabs.map((name, i) => (
          <button
            key={name}
            role="tab"
            aria-selected={tab === i}
            tabIndex={i === tab ? 0 : -1}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
              e.preventDefault()
              const j =
                e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (i + (e.key === 'ArrowLeft' ? 3 : 1)) % 4
              select(j)
              ;(e.currentTarget.parentElement!.children[j] as HTMLElement).focus()
            }}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div role="tabpanel" key={tab} className="feature">
        <div className="featureMedia">
          {tab === 1 ? (
            <Retail />
          ) : tab === 0 ? (
            <div className="visitPreview">
              <img src={show ? '/media/order.webp' : '/media/arrival.webp'} alt="Simulated café visit" />
              <b>
                {show
                  ? zone
                    ? 'Offer a chocolate croissant'
                    : 'Alex Morgan · Gold'
                  : 'Anonymous visit · +1'}
              </b>
            </div>
          ) : tab === 2 ? (
            <div>
              <img src="/media/wave.webp" alt="Sample appointment call" />
              Olyss　 I have 10 AM or 2 PM. Which works better?
            </div>
          ) : (
            <Lab />
          )}
        </div>
        <div>
          <h3>{questions[tab]}</h3>
          <p>{explanations[tab]}</p>
          {tab === 1 ? (
            <>
              <div className="limit">
                Alert at{' '}
                <span>
                  {limit} {limit === 1 ? 'person' : 'people'}
                </span>
              </div>
              <Range
                label="Alert at"
                min={1}
                max={10}
                step={1}
                value={limit}
                onChange={(n) => {
                  setLimit(n)
                  record(
                    'Queue limit ' +
                      n +
                      ' · ' +
                      (alertAt(n) ? 'Manager alert simulated' : 'No alert needed'),
                  )
                }}
              />
              <div className="result" role="status">
                {alertAt(limit) ? (
                  <>
                    <i />
                    Manager alert simulated
                  </>
                ) : (
                  'No alert needed'
                )}
              </div>
            </>
          ) : tab === 0 ? (
            <div className="choices">
              <Switch label="Loyalty check-in" on={show} change={() => setShow(!show)} />
              <Switch
                label="Pairing suggestion"
                disabled={!show}
                on={zone}
                change={() => setZone(!zone)}
              />
            </div>
          ) : tab === 2 ? (
            <div className="choices">
              {['10 AM', '2 PM'].map((v) => (
                <button
                  key={v}
                  aria-pressed={slot === v}
                  className={'btn ' + (slot === v ? '' : 'outline')}
                  onClick={() => setSlot(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          ) : (
            <div className="choices">
              Expected destination　<b>Lane B</b>
            </div>
          )}
          <Link className="btn" href={href}>
            Try this workflow
          </Link>
        </div>
      </div>
    </section>
  )
}
export function Studio() {
  const { context } = useSession(),
    href = '/contact?context=' + context
  return (
    <>
      <section className="wrap studio" id="about">
        <div>
          <div className="crumb">About Olyss</div>
          <h2>
            How we work<span className="blue">.</span>
          </h2>
          <p>
            Olyss is an AI engineering company. We build custom systems that connect cameras,
            conversations and software with machines in the physical world.
          </p>
          <Action href={href}>Discuss a project</Action>
        </div>
        <div>
          {[
            [
              'Walk us through a task',
              'Show us what starts it, who handles it and where people get stuck.',
            ],
            [
              'Try a working example',
              'Test a small version with your team. Agree on what it should do when something goes wrong.',
            ],
            [
              'Connect your tools',
              'Link the systems you already use and decide which actions need a person’s approval.',
            ],
          ].map(([a, b], i) => (
            <div className="step" key={a}>
              <span className="mono blue">0{i + 1}</span>
              <div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div data-olyss-part="closing-band" className="closing">
        <div className="wrap">
          <h2>Which task would you start with?</h2>
          <Action href={href}>Contact us</Action>
        </div>
      </div>
      <footer className="wrap">
        <div>
          <Brand />
          <span className="mono">AI ENGINEERING</span>
        </div>
        <Link href="/">System</Link>
        <Link href="/modules">Modules</Link>
        <Link href="/products">Products</Link>
        <Link href="/#use-cases">Use cases</Link>
        <Link href={href}>Contact us</Link>
      </footer>
    </>
  )
}
