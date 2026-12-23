import { STORAGE_KEYS } from '../constants/reader'
import type { BookmarkItem, HighlightColor, HighlightItem, ReadingLocation, TranslationId, Verse } from '../types/bible'
import { useLocalStorage } from './useLocalStorage'

interface UseSavedVersesParams {
  location: ReadingLocation
  translation: TranslationId
}

function removeEntry<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record }
  delete next[key]
  return next
}

export function useSavedVerses({ location, translation }: UseSavedVersesParams) {
  const [bookmarks, setBookmarks] = useLocalStorage<Record<string, BookmarkItem>>(STORAGE_KEYS.bookmarks, {})
  const [highlights, setHighlights] = useLocalStorage<Record<string, HighlightItem>>(STORAGE_KEYS.highlights, {})
  const buildKey = (verseNumber: number) => `${location.bookId}:${location.chapter}:${verseNumber}`
  function toggleBookmark(verse: Verse): void {
    const key = buildKey(verse.verse)
    setBookmarks((previous) => {
      if (previous[key]) {
        return removeEntry(previous, key)
      }
      return {
        ...previous,
        [key]: { key, bookId: location.bookId, chapter: location.chapter, verse: verse.verse, text: verse.text, translation, createdAt: Date.now() },
      }
    })
  }
  function setHighlight(verse: Verse, color: HighlightColor | null): void {
    const key = buildKey(verse.verse)
    setHighlights((previous) => {
      if (!color) {
        return removeEntry(previous, key)
      }
      return {
        ...previous,
        [key]: { key, bookId: location.bookId, chapter: location.chapter, verse: verse.verse, color, text: verse.text, translation, updatedAt: Date.now() },
      }
    })
  }
  return {
    bookmarks,
    highlights,
    savedCount: Object.keys(bookmarks).length + Object.keys(highlights).length,
    toggleBookmark,
    setHighlight,
    removeBookmark: (key: string) => setBookmarks((previous) => removeEntry(previous, key)),
    removeHighlight: (key: string) => setHighlights((previous) => removeEntry(previous, key)),
  }
}
