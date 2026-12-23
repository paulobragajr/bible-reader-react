import { useEffect, useRef, useState } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import { SEARCH_FOCUS_DELAY_MS } from '../constants/reader'
import { parseReference } from '../data/books'
import { useScriptureSearch } from '../hooks/useScriptureSearch'
import type { TranslationId } from '../types/bible'
import { SearchResults } from './SearchResults'

interface SearchModalProps {
  open: boolean
  translation: TranslationId
  onClose: () => void
  onJump: (bookId: number, chapter: number, verse?: number) => void
}

function SearchModalContent({ translation, onClose, onJump }: Omit<SearchModalProps, 'open'>) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const parsedRef = parseReference(query)
  const { results, loading, source, failed } = useScriptureSearch({ open: true, translation, query })
  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), SEARCH_FOCUS_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])
  function handleSelect(bookId: number, chapter: number, verse?: number): void {
    onJump(bookId, chapter, verse)
    onClose()
  }
  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Escape') onClose()
    if (event.key === 'Enter' && parsedRef) handleSelect(parsedRef.bookId, parsedRef.chapter, parsedRef.verse)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-(--border) bg-(--bg-elevated) shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Buscar na Bíblia">
        <div className="flex items-center gap-3 border-b border-(--border) px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-(--text-faint)" />
          <input ref={inputRef} type="text" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={handleKeyDown} placeholder='Buscar palavra ou ir para referência (ex: "João 3:16", "Sl 23")' className="w-full bg-transparent text-sm text-(--text) outline-none placeholder:opacity-60" aria-label="Buscar palavra ou referência" />
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-(--text-faint)" aria-label="Buscando" />
          ) : (
            <button type="button" onClick={onClose} className="text-(--text-faint)" aria-label="Fechar busca"><X className="h-4 w-4" /></button>
          )}
        </div>
        <SearchResults failed={failed} query={query} parsedRef={parsedRef} results={results} loading={loading} source={source} onSelect={handleSelect} />
      </div>
    </div>
  )
}

export function SearchModal({ open, translation, onClose, onJump }: SearchModalProps) {
  if (!open) return null
  return <SearchModalContent translation={translation} onClose={onClose} onJump={onJump} />
}
