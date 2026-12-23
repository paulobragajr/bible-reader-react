import { Bookmark } from 'lucide-react'
import type { HighlightColor, Verse } from '../types/bible'

interface VerseItemProps {
  verse: Verse
  highlightColor?: HighlightColor
  isBookmarked: boolean
  isSelected: boolean
  isReading?: boolean
  verseRef: (element: HTMLButtonElement | null) => void
  onToggleSelect: () => void
}

export function VerseItem({ verse, highlightColor, isBookmarked, isSelected, isReading = false, verseRef, onToggleSelect }: VerseItemProps) {
  const highlightClass = highlightColor ? `highlight-${highlightColor}` : ''
  const selectedClass = isSelected ? 'outline-[1.5px] outline-(--accent) outline-offset-1' : 'outline-none'
  const numberColor = isBookmarked ? 'text-(--accent)' : 'text-(--text-faint)'
  return (
    <button
      ref={verseRef}
      type="button"
      aria-pressed={isSelected}
      aria-current={isReading ? 'true' : undefined}
      onClick={onToggleSelect}
      className={`group relative -mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 py-1 text-left transition-colors ${highlightClass} ${selectedClass}`}
    >
      <sup className={`mr-1.5 select-none font-sans text-[0.65em] font-semibold ${numberColor}`}>
        {verse.verse}
      </sup>
      <span>{verse.text}</span>
      {isBookmarked && <Bookmark className="ml-1.5 inline-block h-3.5 w-3.5 fill-current align-baseline text-(--accent)" aria-label="Versículo favoritado" />}
    </button>
  )
}
