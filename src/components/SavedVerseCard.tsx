import { Trash2 } from 'lucide-react'
import { getBookById } from '../data/books'
import type { HighlightColor } from '../types/bible'

interface SavedVerseCardProps {
  itemKey: string
  bookId: number
  chapter: number
  verse: number
  text: string
  highlightColor?: HighlightColor
  removeLabel: string
  onJump: (bookId: number, chapter: number, verse: number) => void
  onRemove: (key: string) => void
}

export function SavedVerseCard(props: SavedVerseCardProps) {
  const bookName = getBookById(props.bookId).name
  const surfaceClass = props.highlightColor ? `highlight-${props.highlightColor}` : 'bg-(--bg)'
  const handleJump = () => props.onJump(props.bookId, props.chapter, props.verse)
  return (
    <div className={`rounded-xl border border-(--border) p-3 ${surfaceClass}`}>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={handleJump} className="text-xs font-semibold text-(--accent) hover:underline">
          {bookName} {props.chapter}:{props.verse}
        </button>
        <button type="button" onClick={() => props.onRemove(props.itemKey)} className="p-1 text-(--text-muted) opacity-60 hover:opacity-100" aria-label={props.removeLabel}>
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <button type="button" onClick={handleJump} className="font-reading-serif mt-1.5 block w-full cursor-pointer text-left text-sm leading-relaxed text-(--text)">
        {props.text}
      </button>
    </div>
  )
}
