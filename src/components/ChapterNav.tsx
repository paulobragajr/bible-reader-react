import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ChapterNavProps {
  chapter: number
  totalChapters: number
  hasPrev: boolean
  hasNext: boolean
  onPrevChapter: () => void
  onNextChapter: () => void
}

export function ChapterNav({
  chapter,
  totalChapters,
  hasPrev,
  hasNext,
  onPrevChapter,
  onNextChapter,
}: ChapterNavProps) {
  return (
    <nav className="chapter-navigation mt-16 flex items-center justify-between border-t border-(--border) pt-6" aria-label="Navegação entre capítulos">
      <button type="button" onClick={onPrevChapter} disabled={!hasPrev} className="flex items-center gap-1.5 rounded-xl border border-(--border) bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text) transition-opacity disabled:cursor-not-allowed disabled:opacity-35">
        <ChevronLeft className="h-4 w-4" />
        <span>Anterior</span>
      </button>
      <span className="text-xs font-medium text-(--text-faint)">
        Cap. {chapter} de {totalChapters}
      </span>
      <button type="button" onClick={onNextChapter} disabled={!hasNext} className="flex items-center gap-1.5 rounded-xl border border-(--border) bg-(--bg-elevated) px-4 py-2.5 text-sm font-medium text-(--text) transition-opacity disabled:cursor-not-allowed disabled:opacity-35">
        <span>Próximo</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}
