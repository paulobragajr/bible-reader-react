import { ChapterHeading } from './ChapterHeading'
import { ChapterAudio } from './ChapterAudio'
import { useCallback, useEffect, useRef, useState } from 'react'
import { COPY_FEEDBACK_DURATION_MS } from '../constants/reader'
import type { Book, BookmarkItem, ChapterData, HighlightColor, HighlightItem, ReaderSettings, Translation, Verse } from '../types/bible'
import { ChapterNav } from './ChapterNav'
import { OfflineNotice, ReaderError, ReaderSkeleton } from './ReaderStates'
import { VerseActionBar } from './VerseActionBar'
import { VerseList } from './VerseList'

interface ReaderProps {
  book: Book
  chapter: number
  translation: Translation
  data: ChapterData | null
  loading: boolean
  error: string | null
  settings: ReaderSettings
  highlights: Record<string, HighlightItem>
  bookmarks: Record<string, BookmarkItem>
  focusVerse?: number
  onRetry: () => void
  onPrevChapter: () => void
  onNextChapter: () => void
  hasPrev: boolean
  hasNext: boolean
  onToggleBookmark: (verse: Verse) => void
  onSetHighlight: (verse: Verse, color: HighlightColor | null) => void
}

export function Reader(props: ReaderProps) {
  const scopeKey = `${props.book.id}:${props.chapter}:${props.translation.id}:${props.focusVerse ?? ''}`
  const audioScopeKey = `${props.book.id}:${props.chapter}:${props.translation.id}`
  const [narration, setNarration] = useState<{ scopeKey: string; verse: number | null }>({ scopeKey: audioScopeKey, verse: null })
  const readingVerse = narration.scopeKey === audioScopeKey && !props.loading && !props.error ? narration.verse : null
  const handleReadingVerse = useCallback((verse: number | null) => setNarration({ scopeKey: audioScopeKey, verse }), [audioScopeKey])
  const [selection, setSelection] = useState<{ scopeKey: string; verse: number | null }>({ scopeKey, verse: props.focusVerse ?? null })
  const [copiedScopeKey, setCopiedScopeKey] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const verseRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const selectedVerse = selection.scopeKey === scopeKey ? selection.verse : (props.focusVerse ?? null)
  const activeVerse = props.data?.verses.find((item) => item.verse === selectedVerse) ?? null
  const activeKey = activeVerse ? `${props.book.id}:${props.chapter}:${activeVerse.verse}` : ''
  useEffect(() => {
    if (readingVerse !== null) verseRefs.current[readingVerse]?.scrollIntoView({ block: 'nearest', behavior: 'auto' })
  }, [readingVerse, audioScopeKey])
  useEffect(() => {
    if (!props.focusVerse) containerRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [scopeKey, props.focusVerse])
  useEffect(() => {
    if (props.focusVerse && props.data) verseRefs.current[props.focusVerse]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [props.focusVerse, props.data])
  async function handleCopy(): Promise<void> {
    if (!activeVerse) return
    const text = `"${activeVerse.text}" — ${props.book.name} ${props.chapter}:${activeVerse.verse} (${props.translation.label})`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedScopeKey(scopeKey)
      window.setTimeout(() => setCopiedScopeKey(null), COPY_FEEDBACK_DURATION_MS)
    } catch (clipboardError: unknown) {
      if (clipboardError instanceof Error) setCopiedScopeKey(null)
    }
  }
  const toggleVerse = (verseNumber: number) => setSelection({ scopeKey, verse: selectedVerse === verseNumber ? null : verseNumber })
  return (
    <main ref={containerRef} className="reader-surface relative flex-1 overflow-y-auto">
      <div className="reading-column">
        <ChapterHeading group={props.book.group} translationLabel={props.translation.label} bookName={props.book.name} chapter={props.chapter} />
        {!props.loading && !props.error && props.data && props.data.verses.length > 0 && <ChapterAudio key={audioScopeKey} data={props.data} bookName={props.book.name} onVerseChange={handleReadingVerse} />}
        {!props.loading && props.data?.source === 'local' && <OfflineNotice />}
        {props.loading && <ReaderSkeleton />}
        {!props.loading && props.error && <ReaderError message={props.error} onRetry={props.onRetry} />}
        {!props.loading && !props.error && props.data && <VerseList bookId={props.book.id} chapter={props.chapter} data={props.data} settings={props.settings} highlights={props.highlights} bookmarks={props.bookmarks} selectedVerse={selectedVerse} readingVerse={readingVerse} verseRefs={verseRefs} onToggleVerse={toggleVerse} />}
        {!props.loading && props.data && <p className="reading-hint">Toque em um versículo para destacar ou favoritar.</p>}
        {!props.loading && <ChapterNav chapter={props.chapter} totalChapters={props.book.chapters} hasPrev={props.hasPrev} hasNext={props.hasNext} onPrevChapter={props.onPrevChapter} onNextChapter={props.onNextChapter} />}
      </div>
      {activeVerse && <VerseActionBar book={props.book} chapter={props.chapter} verse={activeVerse} isBookmarked={Boolean(props.bookmarks[activeKey])} highlightColor={props.highlights[activeKey]?.color} copied={copiedScopeKey === scopeKey} onSetHighlight={(color) => props.onSetHighlight(activeVerse, color)} onToggleBookmark={() => props.onToggleBookmark(activeVerse)} onCopy={handleCopy} onClose={() => setSelection({ scopeKey, verse: null })} />}
    </main>
  )
}
