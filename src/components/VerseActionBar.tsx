import { Bookmark, Check, Copy, X } from 'lucide-react'
import { HIGHLIGHT_SWATCHES } from '../constants/reader'
import type { Book, HighlightColor, Verse } from '../types/bible'

interface VerseActionBarProps {
  book: Book
  chapter: number
  verse: Verse
  isBookmarked: boolean
  highlightColor?: HighlightColor
  copied: boolean
  onSetHighlight: (color: HighlightColor | null) => void
  onToggleBookmark: () => void
  onCopy: () => void
  onClose: () => void
}

function HighlightSwatchList({
  activeColor,
  onSelect,
}: {
  activeColor?: HighlightColor
  onSelect: (color: HighlightColor | null) => void
}) {
  return (
    <div className="flex items-center gap-1.5 pr-1">
      {HIGHLIGHT_SWATCHES.map((swatch) => {
        const isCurrent = activeColor === swatch.color
        return (
          <button
            key={swatch.color}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => onSelect(isCurrent ? null : swatch.color)}
            className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 ${swatch.swatchClass} ${isCurrent ? 'border-(--text) shadow-[0_0_0_2px_var(--bg-elevated)_inset]' : 'border-black/12'}`}
            title={`Destacar em ${swatch.label.toLowerCase()}`}
            aria-label={`Destacar em ${swatch.label.toLowerCase()}`}
          />
        )
      })}
    </div>
  )
}

export function VerseActionBar(props: VerseActionBarProps) {
  const bookmarkLabel = props.isBookmarked ? 'Remover favorito' : 'Favoritar versículo'
  return (
    <div className="verse-action-dock fixed bottom-5 left-1/2 z-30 -translate-x-1/2 px-4">
      <div className="flex items-center gap-2 rounded-2xl border border-(--border) bg-(--bg-elevated) px-3 py-2 shadow-xl" role="toolbar" aria-label="Ações do versículo">
        <span className="whitespace-nowrap border-r border-(--border) pr-2 text-xs font-semibold text-(--text-muted)">
          {props.book.abbrev} {props.chapter}:{props.verse.verse}
        </span>
        <HighlightSwatchList activeColor={props.highlightColor} onSelect={props.onSetHighlight} />
        <button type="button" aria-pressed={props.isBookmarked} onClick={props.onToggleBookmark} className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${props.isBookmarked ? 'bg-(--accent-soft) text-(--accent)' : 'bg-transparent text-(--text-muted)'}`} title={bookmarkLabel} aria-label={bookmarkLabel}>
          <Bookmark className={`h-4 w-4 ${props.isBookmarked ? 'fill-current' : ''}`} />
        </button>
        <button type="button" onClick={props.onCopy} className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${props.copied ? 'text-(--accent)' : 'text-(--text-muted)'}`} title="Copiar versículo" aria-label="Copiar versículo">
          {props.copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
        <button type="button" onClick={props.onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-(--text-faint) transition-colors" aria-label="Fechar seleção">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
