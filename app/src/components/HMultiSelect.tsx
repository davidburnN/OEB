import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'

interface Props {
  value: string[]
  options: string[]
  onChange: (next: string[]) => void
  ariaLabel?: string
  pickPlaceholder?: string
  noneLabel?: string
  doneLabel?: string
  clearLabel?: string
  single?: boolean
  optionLabels?: Readonly<Record<string, string>>
}

function panelPosition(trigger: HTMLElement): CSSProperties {
  const rect = trigger.getBoundingClientRect()
  const width = Math.min(Math.max(rect.width, 280), window.innerWidth - 16)
  const left = Math.min(rect.left, window.innerWidth - width - 8)
  const spaceBelow = window.innerHeight - rect.bottom
  const openUp = spaceBelow < 220 && rect.top > spaceBelow
  return {
    position: 'fixed',
    zIndex: 5000,
    left: Math.max(8, left),
    width,
    top: openUp ? undefined : rect.bottom + 4,
    bottom: openUp ? window.innerHeight - rect.top + 4 : undefined,
    maxHeight: Math.min(280, openUp ? rect.top - 12 : spaceBelow - 12),
  }
}

export function HMultiSelect({
  value,
  options,
  onChange,
  ariaLabel,
  pickPlaceholder = '點選 H statement…',
  noneLabel = '無',
  doneLabel = '完成',
  clearLabel = '清除',
  single = false,
  optionLabels,
}: Props) {
  const [open, setOpen] = useState(false)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    setPanelStyle(panelPosition(triggerRef.current))
    if (single) {
      const panel = panelRef.current
      const option = panel?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
        ?? panel?.querySelector<HTMLButtonElement>('[role="option"]')
      option?.focus({ preventScroll: true })
    }
  }, [open, single])

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      const target = e.target as Node
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus({ preventScroll: true })
      }
    }
    function onReposition() {
      if (!triggerRef.current) return
      setPanelStyle(panelPosition(triggerRef.current))
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open])

  function toggle(code: string) {
    if (single) {
      onChange([code])
      setOpen(false)
      triggerRef.current?.focus({ preventScroll: true })
      return
    }
    if (code === '無') {
      onChange(value.includes('無') ? [] : ['無'])
      return
    }
    const withoutNone = value.filter((c) => c !== '無')
    if (withoutNone.includes(code)) {
      onChange(withoutNone.filter((c) => c !== code))
    } else {
      onChange([...withoutNone, code])
    }
  }

  function optionLabel(code: string): string {
    return optionLabels?.[code] ?? (code === '無' ? noneLabel : code)
  }

  const label =
    value.length === 0
      ? pickPlaceholder
      : value.includes('無')
        ? noneLabel
        : value.map(optionLabel).join('; ')

  return (
    <div className={`h-multi ${open ? 'is-open' : ''}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="h-multi-trigger"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-label={single && ariaLabel ? `${ariaLabel} · ${label}` : ariaLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={value.length === 0 ? 'is-placeholder' : ''}>{label}</span>
        <span className="h-multi-caret" aria-hidden>
          ▾
        </span>
      </button>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              className="h-multi-panel"
              id={listId}
              role="listbox"
              aria-multiselectable={!single || undefined}
              style={panelStyle}
              onKeyDown={(e) => {
                if (!single) return
                if (e.key === 'Tab') {
                  setOpen(false)
                  triggerRef.current?.focus({ preventScroll: true })
                  return
                }
                if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
                const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'))
                const index = items.indexOf(document.activeElement as HTMLButtonElement)
                const next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
                  : (index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
                e.preventDefault()
                const option = items[next]
                if (!option) return
                option.focus({ preventScroll: true })
                const panelBounds = e.currentTarget.getBoundingClientRect()
                const optionBounds = option.getBoundingClientRect()
                if (optionBounds.bottom > panelBounds.bottom) {
                  e.currentTarget.scrollTop += optionBounds.bottom - panelBounds.bottom
                } else if (optionBounds.top < panelBounds.top) {
                  e.currentTarget.scrollTop -= panelBounds.top - optionBounds.top
                }
              }}
            >
              {!single && <div className="h-multi-toolbar">
                <button type="button" className="btn-link" onClick={() => onChange([])}>
                  {clearLabel}
                </button>
                <button type="button" className="btn-link" onClick={() => setOpen(false)}>
                  {doneLabel}
                </button>
              </div>}
              <div className={single ? 'h-multi-grid h-single-grid' : 'h-multi-grid'}>
                {options.map((code) => {
                  const checked = value.includes(code)
                  return (
                    <button
                      key={code}
                      type="button"
                      role="option"
                      aria-selected={checked}
                      className={`h-chip ${checked ? 'is-checked' : ''}`}
                      onClick={() => toggle(code)}
                    >
                      {optionLabel(code)}
                    </button>
                  )
                })}
              </div>
            </div>,
            rootRef.current?.closest('dialog') ?? document.body,
          )
        : null}
    </div>
  )
}
