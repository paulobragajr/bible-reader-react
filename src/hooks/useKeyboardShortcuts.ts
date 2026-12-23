import { useEffect } from 'react'

interface UseKeyboardShortcutsParams {
  searchOpen: boolean
  hasPrev: boolean
  hasNext: boolean
  onToggleSearch: () => void
  onPrevChapter: () => void
  onNextChapter: () => void
}

const IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

export function useKeyboardShortcuts(params: UseKeyboardShortcutsParams): void {
  const { searchOpen, hasPrev, hasNext, onToggleSearch, onPrevChapter, onNextChapter } = params
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onToggleSearch()
        return
      }
      const targetTag = event.target instanceof HTMLElement ? event.target.tagName : ''
      if (IGNORED_TAGS.has(targetTag) || searchOpen) {
        return
      }
      if (event.key === 'ArrowLeft' && hasPrev) {
        onPrevChapter()
      } else if (event.key === 'ArrowRight' && hasNext) {
        onNextChapter()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasNext, hasPrev, onNextChapter, onPrevChapter, onToggleSearch, searchOpen])
}
