import { useEffect, useRef, useState } from 'react'
import type { AppLanguage } from '../i18n/messages'

type Point = { x: number; y: number }

const inset = 12
function clampToViewport({ x, y }: Point, button: HTMLButtonElement): Point {
  const maxX = document.documentElement.clientWidth - button.offsetWidth - inset
  const maxY = window.innerHeight - button.offsetHeight - inset
  return {
    x: Math.max(inset, Math.min(x, maxX)),
    y: Math.max(inset, Math.min(y, maxY)),
  }
}

export function BackToTop({ lang }: { lang: AppLanguage }) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState<Point | null>(null)
  const drag = useRef<{ id: number; start: Point; origin: Point; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 700px)')

    function updateVisibility() {
      setVisible(mobile.matches && window.scrollY > 0)
    }

    function keepOnScreen() {
      const button = buttonRef.current
      if (!mobile.matches || !button || drag.current) return
      setPosition((current) => current && clampToViewport(current, button))
    }

    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', keepOnScreen)
    mobile.addEventListener('change', updateVisibility)
    updateVisibility()

    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', keepOnScreen)
      mobile.removeEventListener('change', updateVisibility)
    }
  }, [])

  return (
    <button
      ref={buttonRef}
      type="button"
      className="back-to-top"
      data-visible={visible}
      style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
      aria-label={lang === 'en' ? 'Back to top' : '回到頂端'}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        const bounds = event.currentTarget.getBoundingClientRect()
        suppressClick.current = false
        drag.current = {
          id: event.pointerId,
          start: { x: event.clientX, y: event.clientY },
          origin: { x: bounds.left, y: bounds.top },
          moved: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const active = drag.current
        if (!active || active.id !== event.pointerId) return
        const dx = event.clientX - active.start.x
        const dy = event.clientY - active.start.y
        if (!active.moved && Math.hypot(dx, dy) < 5) return
        active.moved = true
        suppressClick.current = true
        setPosition(clampToViewport({
          x: active.origin.x + dx,
          y: active.origin.y + dy,
        }, event.currentTarget))
      }}
      onLostPointerCapture={(event) => {
        if (drag.current?.id !== event.pointerId) return
        drag.current = null
      }}
      onClick={(event) => {
        if (event.detail > 0 && suppressClick.current) {
          suppressClick.current = false
          return
        }
        document.querySelector<HTMLElement>('.topbar')?.focus({ preventScroll: true })
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' })
      }}
    >
      <span aria-hidden="true">↑</span>
    </button>
  )
}
