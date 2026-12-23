import { useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR = 'button, input, select, [tabindex="0"]'

function trapFocus(event: KeyboardEvent, popup: HTMLElement | null): void {
  const controls = Array.from(popup?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [])
  const first = controls[0]
  const last = controls[controls.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!popup?.contains(document.activeElement) || (!event.shiftKey && document.activeElement === last)) {
    event.preventDefault()
    first?.focus()
  }
}

export function usePopupFocus({ open, onClose }: { open: boolean; onClose: () => void }) {
  const popupRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement
    const popup = popupRef.current
    popup?.querySelector<HTMLElement>('input')?.focus()
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      trapFocus(event, popup)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [open, onClose])
  return popupRef
}
