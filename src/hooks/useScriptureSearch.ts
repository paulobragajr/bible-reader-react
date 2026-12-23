import { useEffect, useState } from 'react'
import { MIN_SEARCH_QUERY_LENGTH, SEARCH_DEBOUNCE_MS } from '../constants/reader'
import { searchScripture } from '../services/bibleApi'
import type { DataSource, SearchResult, TranslationId } from '../types/bible'

interface UseScriptureSearchParams {
  open: boolean
  translation: TranslationId
  query: string
}

interface SearchState {
  resolvedKey: string
  results: SearchResult[]
  source: DataSource
  failed?: boolean
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function useScriptureSearch({ open, translation, query }: UseScriptureSearchParams) {
  const trimmed = query.trim()
  const isSearchable = open && trimmed.length >= MIN_SEARCH_QUERY_LENGTH
  const requestKey = isSearchable ? `${translation}:${trimmed}` : ''
  const [state, setState] = useState<SearchState>({
    resolvedKey: '',
    results: [],
    source: 'api',
  })
  useEffect(() => {
    if (!isSearchable) {
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await searchScripture({ translation, query: trimmed, signal: controller.signal })
        setState({ resolvedKey: requestKey, results: response.results, source: response.source })
      } catch (searchError: unknown) {
        if (!isAbortError(searchError)) {
          setState({ resolvedKey: requestKey, results: [], source: 'api', failed: true })
        }
      }
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [isSearchable, requestKey, translation, trimmed])
  if (!isSearchable) {
    return { results: [], loading: false, source: 'api' as DataSource }
  }
  const isResolved = state.resolvedKey === requestKey
  return {
    results: isResolved ? state.results : [],
    loading: !isResolved,
    failed: isResolved && state.failed,
    source: isResolved ? state.source : ('api' as DataSource),
  }
}
