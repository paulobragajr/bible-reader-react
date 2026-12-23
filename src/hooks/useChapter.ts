import { useEffect, useState } from 'react'
import { fetchChapter } from '../services/bibleApi'
import type { ChapterData, TranslationId } from '../types/bible'

const DEFAULT_CHAPTER_ERROR = 'Não foi possível carregar este capítulo.'

interface UseChapterParams {
  translation: TranslationId
  bookId: number
  chapter: number
}

interface ChapterRequestState {
  resolvedKey: string | null
  data: ChapterData | null
  error: string | null
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function useChapter({ translation, bookId, chapter }: UseChapterParams) {
  const [reloadTick, setReloadTick] = useState(0)
  const requestKey = `${translation}:${bookId}:${chapter}:${reloadTick}`
  const [state, setState] = useState<ChapterRequestState>({
    resolvedKey: null,
    data: null,
    error: null,
  })
  useEffect(() => {
    const controller = new AbortController()
    fetchChapter({ translation, bookId, chapter, signal: controller.signal })
      .then((result) => {
        setState({ resolvedKey: requestKey, data: result, error: null })
      })
      .catch((fetchError: unknown) => {
        if (isAbortError(fetchError)) {
          return
        }
        const message = fetchError instanceof Error ? fetchError.message : DEFAULT_CHAPTER_ERROR
        setState({ resolvedKey: requestKey, data: null, error: message })
      })
    return () => controller.abort()
  }, [translation, bookId, chapter, requestKey])
  const loading = state.resolvedKey !== requestKey
  return {
    data: state.data,
    loading,
    error: loading ? null : state.error,
    retry: () => setReloadTick((tick) => tick + 1),
  }
}
