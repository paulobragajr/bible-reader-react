import type { Book } from '../types/bible'

interface SidebarChapterGridProps {
  book: Book
  currentBookId: number
  currentChapter: number
  onChooseChapter: (bookId: number, chapter: number) => void
}

export function SidebarChapterGrid({
  book,
  currentBookId,
  currentChapter,
  onChooseChapter,
}: SidebarChapterGridProps) {
  const chapterLabel = book.chapters === 1 ? 'capítulo' : 'capítulos'
  const chapters = Array.from({ length: book.chapters }, (_, index) => index + 1)
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-(--text-faint)">{book.group}</p>
        <h2 className="font-reading-serif mt-0.5 text-xl font-semibold text-(--text)">{book.name}</h2>
        <p className="mt-1 text-xs text-(--text-muted)">{book.chapters} {chapterLabel}</p>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {chapters.map((chapterNumber) => {
          const isActive = book.id === currentBookId && chapterNumber === currentChapter
          return (
            <button
              key={chapterNumber}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChooseChapter(book.id, chapterNumber)}
              className={`flex h-10 items-center justify-center rounded-lg border text-sm font-medium transition-colors ${isActive ? 'border-(--accent) bg-(--accent) text-white' : 'border-transparent bg-(--bg-subtle) text-(--text)'}`}
            >
              {chapterNumber}
            </button>
          )
        })}
      </div>
    </div>
  )
}
