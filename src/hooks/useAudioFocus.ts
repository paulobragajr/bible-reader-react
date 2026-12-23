import { useLayoutEffect, useRef, type RefObject } from 'react'

export function useAudioFocus(returnFocusRef: RefObject<HTMLButtonElement | null>) {
  const playerRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const player = playerRef.current
    const returnTarget = returnFocusRef.current
    player?.querySelector<HTMLButtonElement>('button')?.focus()
    return () => {
      if (player?.contains(document.activeElement)) queueMicrotask(() => { if (returnTarget?.isConnected) returnTarget.focus() })
    }
  }, [returnFocusRef])
  return playerRef
}
