import { useCallback, useEffect, useState } from 'react'
import { BookmarksPanel } from './components/BookmarksPanel'
import { Header } from './components/Header'
import { Reader } from './components/Reader'
import { SearchModal } from './components/SearchModal'
import { BooksPopover } from './components/BooksPopover'
import { DEFAULT_LOCATION, DEFAULT_SETTINGS, DEFAULT_TRANSLATION, STORAGE_KEYS } from './constants/reader'
import { BOOKS, getBookById, TRANSLATIONS } from './data/books'
import { useChapter } from './hooks/useChapter'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useSavedVerses } from './hooks/useSavedVerses'
import type { ReaderSettings, ReadingLocation, TranslationId } from './types/bible'

function getPreviousLocation(location: ReadingLocation): ReadingLocation | null {
  if (location.chapter > 1) return { bookId: location.bookId, chapter: location.chapter - 1 }
  if (location.bookId <= 1) return null
  const prevBook = getBookById(location.bookId - 1)
  return { bookId: prevBook.id, chapter: prevBook.chapters }
}

function getNextLocation(location: ReadingLocation, totalChapters: number): ReadingLocation | null {
  if (location.chapter < totalChapters) return { bookId: location.bookId, chapter: location.chapter + 1 }
  const lastBookId = BOOKS[BOOKS.length - 1].id
  return location.bookId < lastBookId ? { bookId: location.bookId + 1, chapter: 1 } : null
}

export default function App() {
  const [settings, setSettings] = useLocalStorage<ReaderSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  const [location, setLocation] = useLocalStorage<ReadingLocation>(STORAGE_KEYS.location, DEFAULT_LOCATION)
  const [storedTranslation, setTranslationId] = useLocalStorage<TranslationId>(STORAGE_KEYS.translation, DEFAULT_TRANSLATION)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bookmarksOpen, setBookmarksOpen] = useState(false)
  const book = getBookById(location.bookId)
  const translation = TRANSLATIONS.find((item) => item.id === storedTranslation) ?? TRANSLATIONS[0]
  const translationId = translation.id
  const chapterState = useChapter({ translation: translationId, bookId: location.bookId, chapter: location.chapter })
  const saved = useSavedVerses({ location, translation: translationId })
  const prevLocation = getPreviousLocation(location)
  const nextLocation = getNextLocation(location, book.chapters)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme)
  }, [settings.theme])
  const handleJump = useCallback((bookId: number, chapter: number, highlightVerse?: number) => {
    setLocation({ bookId, chapter, highlightVerse })
  }, [setLocation])
  const handlePrevChapter = useCallback(() => {
    if (prevLocation) handleJump(prevLocation.bookId, prevLocation.chapter)
  }, [handleJump, prevLocation])
  const handleNextChapter = useCallback(() => {
    if (nextLocation) handleJump(nextLocation.bookId, nextLocation.chapter)
  }, [handleJump, nextLocation])
  const handleToggleSearch = useCallback(() => setSearchOpen((previous) => !previous), [])
  useKeyboardShortcuts({ searchOpen, hasPrev: Boolean(prevLocation), hasNext: Boolean(nextLocation), onToggleSearch: handleToggleSearch, onPrevChapter: handlePrevChapter, onNextChapter: handleNextChapter })
  return (
    <div className="app-shell flex h-full overflow-hidden">
      <BooksPopover key={String(sidebarOpen)} open={sidebarOpen} onClose={() => setSidebarOpen(false)} currentBookId={location.bookId} currentChapter={location.chapter} onSelect={handleJump} />
      <div className="app-workspace flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header book={book} chapter={location.chapter} translation={translationId} onTranslationChange={setTranslationId} settings={settings} onSettingsChange={(patch) => setSettings((previous) => ({ ...previous, ...patch }))} booksOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((previous) => !previous)} onOpenSearch={() => setSearchOpen(true)} onOpenBookmarks={() => setBookmarksOpen(true)} savedCount={saved.savedCount} />
        <Reader book={book} chapter={location.chapter} translation={translation} data={chapterState.data} loading={chapterState.loading} error={chapterState.error} settings={settings} highlights={saved.highlights} bookmarks={saved.bookmarks} focusVerse={location.highlightVerse} onRetry={chapterState.retry} onPrevChapter={handlePrevChapter} onNextChapter={handleNextChapter} hasPrev={Boolean(prevLocation)} hasNext={Boolean(nextLocation)} onToggleBookmark={saved.toggleBookmark} onSetHighlight={saved.setHighlight} />
      </div>
      <SearchModal open={searchOpen} translation={translationId} onClose={() => setSearchOpen(false)} onJump={handleJump} />
      <BookmarksPanel open={bookmarksOpen} onClose={() => setBookmarksOpen(false)} bookmarks={saved.bookmarks} highlights={saved.highlights} onJump={handleJump} onRemoveBookmark={saved.removeBookmark} onRemoveHighlight={saved.removeHighlight} />
    </div>
  )
}
