import type { RefObject } from 'react'
import type { BookmarkItem, ChapterData, HighlightItem, ReaderSettings } from '../types/bible'
import { VerseItem } from './VerseItem'

interface VerseListProps {
  bookId: number
  chapter: number
  data: ChapterData
  settings: ReaderSettings
  highlights: Record<string, HighlightItem>
  bookmarks: Record<string, BookmarkItem>
  selectedVerse: number | null
  readingVerse: number | null
  verseRefs: RefObject<Record<number, HTMLButtonElement | null>>
  onToggleVerse: (verseNumber: number) => void
}

export function VerseList(props: VerseListProps) {
  const fontClass = props.settings.fontFamily === 'serif' ? 'font-reading-serif' : 'font-reading-sans'
  return (
    <article className={`${fontClass} text-(--text)`} style={{ fontSize: `${props.settings.fontSize}px`, lineHeight: props.settings.lineHeight }}>
      <div className="space-y-3">
        {props.data.verses.map((verseItem) => {
          const key = `${props.bookId}:${props.chapter}:${verseItem.verse}`
          return (
            <VerseItem
              key={verseItem.verse}
              verse={verseItem}
              highlightColor={props.highlights[key]?.color}
              isBookmarked={Boolean(props.bookmarks[key])}
              isSelected={props.selectedVerse === verseItem.verse}
              isReading={props.readingVerse === verseItem.verse}
              verseRef={(element) => { props.verseRefs.current[verseItem.verse] = element }}
              onToggleSelect={() => props.onToggleVerse(verseItem.verse)}
            />
          )
        })}
      </div>
    </article>
  )
}
