import { useState } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import { usePopupFocus } from '../hooks/usePopupFocus'
import { BOOKS, normalizeText } from '../data/books'
import type { Book, Testament } from '../types/bible'
import { SidebarBookList } from './SidebarBookList'
import { SidebarChapterGrid } from './SidebarChapterGrid'

interface BooksPopoverProps {
  open: boolean
  onClose: () => void
  currentBookId: number
  currentChapter: number
  onSelect: (bookId: number, chapter: number) => void
}

function groupBooksByTestamentAndQuery(testament: Testament, query: string): Array<[string, Book[]]> {
  const normalizedQuery = normalizeText(query)
  const filtered = BOOKS.filter((book) => {
    if (normalizedQuery) {
      return normalizeText(book.name).includes(normalizedQuery) || normalizeText(book.abbrev).includes(normalizedQuery)
    }
    return book.testament === testament
  })
  const groups = new Map<string, Book[]>()
  for (const book of filtered) {
    groups.set(book.group, [...(groups.get(book.group) ?? []), book])
  }
  return Array.from(groups.entries())
}

function BooksPopoverHeader({ selectedBook, onBack, onClose }: { selectedBook: Book | null; onBack: () => void; onClose: () => void }) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-(--border) px-4">
      {selectedBook ? (
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-(--text) transition-opacity hover:opacity-75">
          <ChevronLeft className="h-4 w-4" />
          <span>Livros</span>
        </button>
      ) : (
        <span className="text-sm font-semibold tracking-tight text-(--text)">Livros da Bíblia</span>
      )}
      <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-(--text-muted) transition-colors hover:opacity-80" aria-label="Fechar livros">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export function BooksPopover({ open, onClose, currentBookId, currentChapter, onSelect }: BooksPopoverProps) {
  const popupRef = usePopupFocus({ open, onClose })
  const [testament, setTestament] = useState<Testament>(() => BOOKS.find((book) => book.id === currentBookId)?.testament ?? 'NT')
  const [query, setQuery] = useState('')
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  function handleChooseChapter(bookId: number, chapter: number): void {
    onSelect(bookId, chapter)
    onClose()
  }
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center px-3 pb-3 pt-16 sm:pt-20">
      <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />
      <section ref={popupRef} id="bible-books" role="dialog" aria-modal="true" tabIndex={-1} className="relative flex max-h-full w-full max-w-md flex-col overflow-hidden rounded-2xl border border-(--border) bg-(--bg-elevated) shadow-xl" aria-label="Livros da Bíblia">
        <BooksPopoverHeader selectedBook={selectedBook} onBack={() => setSelectedBook(null)} onClose={onClose} />
        {selectedBook ? (
          <SidebarChapterGrid book={selectedBook} currentBookId={currentBookId} currentChapter={currentChapter} onChooseChapter={handleChooseChapter} />
        ) : (
          <SidebarBookList query={query} testament={testament} currentBookId={currentBookId} groupedBooks={groupBooksByTestamentAndQuery(testament, query)} onQueryChange={setQuery} onTestamentChange={setTestament} onSelectBook={setSelectedBook} />
        )}
      </section>
    </div>
  )
}
