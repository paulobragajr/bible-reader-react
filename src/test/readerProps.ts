import type { ComponentProps } from 'react'
import { vi } from 'vitest'
import { Reader } from '../components/Reader'
import { getBookById, TRANSLATIONS } from '../data/books'

export function readerProps(): ComponentProps<typeof Reader> {
  return {
    book: getBookById(19), chapter: 23, translation: TRANSLATIONS[0],
    data: { translation: 'NVIPT', bookId: 19, chapter: 23, source: 'api', verses: [{ verse: 1, text: 'O Senhor é o meu pastor.' }] },
    loading: false, error: null, highlights: {}, bookmarks: {}, hasPrev: true, hasNext: true,
    settings: { theme: 'light', fontSize: 19, lineHeight: 1.85, fontFamily: 'serif' },
    onRetry: vi.fn(), onPrevChapter: vi.fn(), onNextChapter: vi.fn(), onToggleBookmark: vi.fn(), onSetHighlight: vi.fn(),
  }
}
