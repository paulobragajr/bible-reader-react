import { ArrowRight } from 'lucide-react'
import { MIN_SEARCH_QUERY_LENGTH } from '../constants/reader'
import { getBookById } from '../data/books'
import type { DataSource, ParsedReference, SearchResult } from '../types/bible'

interface SearchResultsProps {
  query: string
  parsedRef: ParsedReference | null
  results: SearchResult[]
  failed?: boolean
  loading: boolean
  source: DataSource
  onSelect: (bookId: number, chapter: number, verse?: number) => void
}

function ReferenceShortcut({ parsedRef, onSelect }: { parsedRef: ParsedReference; onSelect: SearchResultsProps['onSelect'] }) {
  const verseSuffix = parsedRef.verse ? `:${parsedRef.verse}` : ''
  const bookName = getBookById(parsedRef.bookId).name
  return (
    <button
      type="button"
      onClick={() => onSelect(parsedRef.bookId, parsedRef.chapter, parsedRef.verse)}
      className="mb-2 flex w-full items-center justify-between rounded-xl bg-(--accent-soft) px-3.5 py-3 text-left text-sm text-(--accent) transition-colors"
    >
      <span className="font-semibold">Ir para {bookName} {parsedRef.chapter}{verseSuffix}</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  )
}

function SearchResultList({ results, source, onSelect }: Pick<SearchResultsProps, 'results' | 'source' | 'onSelect'>) {
  return (
    <div className="space-y-1">
      {source === 'local' && <p className="px-3 pb-1 text-[11px] text-(--text-faint)">Resultados na Tradução Brasileira</p>}
      {results.map((item) => (
        <button
          key={`${item.bookId}:${item.chapter}:${item.verse}`}
          type="button"
          onClick={() => onSelect(item.bookId, item.chapter, item.verse)}
          className="w-full rounded-xl bg-transparent px-3.5 py-2.5 text-left transition-colors hover:opacity-90"
        >
          <p className="text-xs font-semibold text-(--accent)">{getBookById(item.bookId).name} {item.chapter}:{item.verse}</p>
          <p className="font-reading-serif mt-0.5 line-clamp-2 text-sm leading-relaxed text-(--text)">{item.text}</p>
        </button>
      ))}
    </div>
  )
}

export function SearchResults(props: SearchResultsProps) {
  const isShortQuery = props.query.trim().length < MIN_SEARCH_QUERY_LENGTH
  return (
    <div className="max-h-[55vh] overflow-y-auto p-2" aria-live="polite">
      {props.parsedRef && <ReferenceShortcut parsedRef={props.parsedRef} onSelect={props.onSelect} />}
      {isShortQuery && !props.parsedRef && (
        <p className="px-4 py-8 text-center text-xs text-(--text-muted)">
          Digite uma palavra (ex: &ldquo;amor&rdquo;, &ldquo;pastor&rdquo;) ou uma referência (ex: &ldquo;Salmos 23&rdquo;, &ldquo;Jo 3:16&rdquo;).
        </p>
      )}
      {props.failed && <p role="alert">Não foi possível pesquisar nesta tradução. Tente novamente ou selecione TB.</p>}
      {!props.failed && !isShortQuery && !props.loading && props.results.length === 0 && !props.parsedRef && (
        <p className="px-4 py-8 text-center text-sm text-(--text-muted)">
          Nenhum versículo encontrado para &ldquo;{props.query}&rdquo;.
        </p>
      )}
      {props.results.length > 0 && <SearchResultList results={props.results} source={props.source} onSelect={props.onSelect} />}
    </div>
  )
}
