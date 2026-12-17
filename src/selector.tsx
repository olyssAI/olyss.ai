'use client'
import {
  useEffect,
  useRef,
  useState,
  useId,
  useLayoutEffect,
  type KeyboardEvent,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Check } from 'lucide-react'
import { Modal } from './shell'

type Props = { label: string; options: string[]; value: number; change: (n: number) => void }

export function Selector({ label, options, value, change }: Props) {
  const [mode, open] = useState<'sheet' | 'popup' | null>(null)
  const [active, highlight] = useState(value)
  const [position, place] = useState<CSSProperties>({})
  const trigger = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', time: 0 })
  const id = useId()
  const expanded = mode !== null
  function show(index = value) {
    highlight(index)
    open(matchMedia('(max-width:767px)').matches ? 'sheet' : 'popup')
  }
  function dismiss() {
    open(null)
    typed.current.text = ''
  }
  function commit(next: number) {
    dismiss()
    if (next !== value) change(next)
  }
  useLayoutEffect(() => {
    if (mode !== 'popup') return
    function reposition() {
      const rect = trigger.current!.getBoundingClientRect()
      const width = Math.min(innerWidth - 28, Math.max(310, rect.width + 42))
      const below = innerHeight - rect.bottom - 18
      const above = rect.top - (document.querySelector('header')?.offsetHeight || 0) - 18
      const up = below < Math.min(390, options.length * 56 + 54) && above > below
      place({
        width,
        left: Math.max(14, Math.min(rect.left, innerWidth - width - 14)),
        top: up ? undefined : rect.bottom + 8,
        bottom: up ? innerHeight - rect.top + 8 : undefined,
        maxHeight: Math.max(110, up ? above : below),
      })
    }
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node))
        dismiss()
    }
    reposition()
    document.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', reposition)
    window.addEventListener('resize', dismiss)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('scroll', reposition)
      window.removeEventListener('resize', dismiss)
    }
  }, [mode, options.length])
  useEffect(() => {
    if (!mode) return
    const target = box.current?.querySelector<HTMLElement>('[data-active=true]')
    if (mode === 'sheet') target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest' })
  }, [active, mode])
  function keydown(e: KeyboardEvent) {
    const count = options.length
    const start = expanded ? active : value
    let next = start
    if (e.key === 'Tab') {
      if (mode === 'popup') dismiss()
      return
    }
    if (e.key === 'Escape') {
      if (expanded) {
        e.preventDefault()
        dismiss()
      }
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (expanded) commit(active)
      else show()
      return
    }
    if (e.key === 'ArrowDown') next = (start + 1) % count
    else if (e.key === 'ArrowUp') next = (start + count - 1) % count
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = count - 1
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = Date.now()
      const text = (t - typed.current.time < 600 ? typed.current.text : '') + e.key.toLowerCase()
      typed.current = { text, time: t }
      const found = options.findIndex((s) => s.toLowerCase().startsWith(text))
      if (found < 0) return
      next = found
    } else return
    e.preventDefault()
    if (expanded) highlight(next)
    else show(next)
  }
  const menu = (
    <div
      ref={box}
      className={'choiceMenu ' + (mode === 'sheet' ? 'touchChoices' : 'floatingChoices')}
      style={mode === 'popup' ? position : undefined}
      onMouseDown={(e) => {
        if (mode === 'popup') e.preventDefault()
      }}
    >
      {mode === 'popup' && (
        <div className="choiceTitle">
          {label}
          <span>{String(options.length).padStart(2, '0')}</span>
        </div>
      )}
      <div role="listbox" id={id} aria-label={label} onKeyDown={keydown}>
        {options.map((text, i) => (
          <div
            role="option"
            key={text}
            id={id + '-' + i}
            aria-selected={value === i}
            data-active={i === active}
            tabIndex={mode === 'sheet' && i === active ? 0 : undefined}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') highlight(i)
            }}
            onClick={() => commit(i)}
          >
            <span aria-hidden>{String(i + 1).padStart(2, '0')}</span>
            {text}
            {value === i && <Check aria-hidden />}
          </div>
        ))}
      </div>
    </div>
  )
  return (
    <div className="scenario">
      <button
        ref={trigger}
        type="button"
        role="combobox"
        className="choiceTrigger"
        aria-label={label}
        aria-expanded={expanded}
        aria-describedby={id + '-current'}
        aria-controls={expanded ? id : undefined}
        aria-haspopup={mode === 'sheet' ? 'dialog' : 'listbox'}
        aria-activedescendant={mode === 'popup' ? id + '-' + active : undefined}
        onKeyDown={keydown}
        onBlur={() => {
          if (mode === 'popup') dismiss()
        }}
        onClick={() => (expanded ? dismiss() : show())}
      >
        <span id={id + '-current'}>{options[value]}</span>
        <ChevronDown aria-hidden />
      </button>
      {mode === 'popup' && createPortal(menu, document.body)}
      {mode === 'sheet' && (
        <Modal title={label} kind="sheet selectorSheet" close={dismiss}>
          {menu}
        </Modal>
      )}
    </div>
  )
}
