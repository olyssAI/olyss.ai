'use client'
import { useState, useLayoutEffect, useRef } from 'react'
import { Selector } from './panel'
import { industries, Vision } from './vision'
import { calls } from './calls'
import { VoiceDemo } from './voice'
import { Agents, agents } from './agents'
import { Automation, flows } from './automation'
import { Physical, machines } from './physical'

export default function Workspace({
  id,
  initial,
  live,
  slot,
}: {
  id: string
  initial: string
  live: boolean
  slot: string
}) {
  const options = {
    vision: industries,
    voice: calls,
    agents,
    automation: flows,
    'physical-ai': machines,
  }[id]!
  const [index, set] = useState(
    Math.max(
      0,
      options.findIndex((o) => o.id === initial),
    ),
  )
  const label =
    id === 'vision'
      ? 'Industry'
      : id === 'agents'
        ? 'Agent'
        : id === 'automation'
          ? 'Workflow'
          : id === 'voice'
            ? 'Voice scenario'
            : 'Simulation'
  const restore = useRef(false)
  useLayoutEffect(() => {
    if (restore.current) {
      document
        .querySelector<HTMLButtonElement>('.intelligence .tools .choiceTrigger')
        ?.focus({ preventScroll: true })
      restore.current = false
    }
  }, [index])
  const props = {
    index,
    select: (
      <Selector
        label={label}
        options={options.map((o) => o.name)}
        value={index}
        change={(i) => {
          restore.current = true
          set(i)
        }}
      />
    ),
  }
  if (id === 'vision') return <Vision key={index} {...props} initial={initial} />
  if (id === 'voice')
    return <VoiceDemo key={index} {...props} live={live} slot={index === 0 ? slot : ''} />
  if (id === 'agents') return <Agents key={index} {...props} />
  if (id === 'automation') return <Automation key={index} {...props} />
  return <Physical key={index} {...props} />
}
