import { useState } from 'react'
import { Bookmark, Highlighter, X } from 'lucide-react'
import type { BookmarkItem, HighlightItem } from '../types/bible'
import { SavedVerseCard } from './SavedVerseCard'

interface BookmarksPanelProps {
  open: boolean
  onClose: () => void
  bookmarks: Record<string, BookmarkItem>
  highlights: Record<string, HighlightItem>
  onJump: (bookId: number, chapter: number, verse: number) => void
  onRemoveBookmark: (key: string) => void
  onRemoveHighlight: (key: string) => void
}

type SavedTab = 'bookmarks' | 'highlights'

function PanelTabs({ tab, bookmarkCount, highlightCount, onTabChange }: { tab: SavedTab; bookmarkCount: number; highlightCount: number; onTabChange: (tab: SavedTab) => void }) {
  const activeClass = 'bg-(--bg-elevated) text-(--text)'
  const inactiveClass = 'bg-transparent text-(--text-muted)'
  return (
    <div className="border-b border-(--border) p-3">
      <div className="grid grid-cols-2 rounded-lg bg-(--bg-subtle) p-1 text-xs font-medium" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'bookmarks'} onClick={() => onTabChange('bookmarks')} className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-all ${tab === 'bookmarks' ? activeClass : inactiveClass}`}>
          <Bookmark className="h-3.5 w-3.5" /> Favoritos ({bookmarkCount})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'highlights'} onClick={() => onTabChange('highlights')} className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-all ${tab === 'highlights' ? activeClass : inactiveClass}`}>
          <Highlighter className="h-3.5 w-3.5" /> Destaques ({highlightCount})
        </button>
      </div>
    </div>
  )
}

function BookmarkList({ items, onJump, onRemove }: { items: BookmarkItem[]; onJump: BookmarksPanelProps['onJump']; onRemove: (key: string) => void }) {
  if (items.length === 0) {
    return <p className="px-4 py-10 text-center text-sm text-(--text-muted)">Clique em um versículo durante a leitura para favoritar.</p>
  }
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <SavedVerseCard key={item.key} itemKey={item.key} bookId={item.bookId} chapter={item.chapter} verse={item.verse} text={item.text} removeLabel="Remover favorito" onJump={onJump} onRemove={onRemove} />
      ))}
    </div>
  )
}

function HighlightList({ items, onJump, onRemove }: { items: HighlightItem[]; onJump: BookmarksPanelProps['onJump']; onRemove: (key: string) => void }) {
  if (items.length === 0) {
    return <p className="px-4 py-10 text-center text-sm text-(--text-muted)">Selecione um versículo e escolha uma cor para destacar.</p>
  }
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <SavedVerseCard key={item.key} itemKey={item.key} bookId={item.bookId} chapter={item.chapter} verse={item.verse} text={item.text} highlightColor={item.color} removeLabel="Remover destaque" onJump={onJump} onRemove={onRemove} />
      ))}
    </div>
  )
}

export function BookmarksPanel(props: BookmarksPanelProps) {
  const [tab, setTab] = useState<SavedTab>('bookmarks')
  if (!props.open) return null
  const bookmarkList = Object.values(props.bookmarks).sort((first, second) => second.createdAt - first.createdAt)
  const highlightList = Object.values(props.highlights).sort((first, second) => second.updatedAt - first.updatedAt)
  const handleJump = (bookId: number, chapter: number, verse: number) => { props.onJump(bookId, chapter, verse); props.onClose() }
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]" onClick={props.onClose}>
      <aside className="flex h-full w-full max-w-sm flex-col border-l border-(--border) bg-(--bg-elevated) shadow-2xl" onClick={(event) => event.stopPropagation()} aria-label="Favoritos e destaques">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-(--border) px-4">
          <span className="text-sm font-semibold text-(--text)">Salvos</span>
          <button type="button" onClick={props.onClose} className="rounded-lg p-1.5 text-(--text-muted)" aria-label="Fechar salvos"><X className="h-4 w-4" /></button>
        </div>
        <PanelTabs tab={tab} bookmarkCount={bookmarkList.length} highlightCount={highlightList.length} onTabChange={setTab} />
        <div className="flex-1 overflow-y-auto p-3">
          {tab === 'bookmarks' ? <BookmarkList items={bookmarkList} onJump={handleJump} onRemove={props.onRemoveBookmark} /> : <HighlightList items={highlightList} onJump={handleJump} onRemove={props.onRemoveHighlight} />}
        </div>
      </aside>
    </div>
  )
}
