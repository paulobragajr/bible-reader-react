import { MIN_SEARCH_QUERY_LENGTH, SEARCH_RESULT_LIMIT } from '../constants/reader'
import { normalizeText } from '../data/books'
import type { BibleBookData, ChapterData, DataSource, SearchResult, TranslationId } from '../types/bible'
import { sanitizeVerseText } from './textSanitizer'
import { loadTranslation } from './translationData'

export interface FetchChapterParams {
  translation: TranslationId
  bookId: number
  chapter: number
  signal?: AbortSignal
}

export interface SearchScriptureParams {
  translation: TranslationId
  query: string
  signal?: AbortSignal
}

export interface SearchScriptureResponse {
  results: SearchResult[]
  source: DataSource
}

function sourceOf(id: TranslationId): DataSource {
  return id === 'TB' ? 'local' : 'api'
}

export async function fetchChapter(params: FetchChapterParams): Promise<ChapterData> {
  const { translation, bookId, chapter, signal } = params
  const books = await loadTranslation(translation, signal)
  const lines = books[bookId - 1]?.chapters[chapter - 1]
  if (!lines) throw new Error('Capítulo indisponível nesta tradução.')
  const verses = lines.map((line, index) => ({ verse: index + 1, text: sanitizeVerseText(line) }))
  return { translation, bookId, chapter, verses, source: sourceOf(translation) }
}

function searchBooks(books: BibleBookData[], query: string): SearchResult[] {
  const results: SearchResult[] = []
  for (const [bookIndex, book] of books.entries()) {
    for (const [index, lines] of book.chapters.entries()) {
      for (const [offset, line] of lines.entries()) {
        const text = sanitizeVerseText(line)
        if (!normalizeText(text).includes(query)) continue
        results.push({ bookId: bookIndex + 1, chapter: index + 1, verse: offset + 1, text })
        if (results.length >= SEARCH_RESULT_LIMIT) return results
      }
    }
  }
  return results
}

export async function searchScripture(params: SearchScriptureParams): Promise<SearchScriptureResponse> {
  const query = normalizeText(params.query)
  const source = sourceOf(params.translation)
  if (query.length < MIN_SEARCH_QUERY_LENGTH) return { results: [], source }
  const books = await loadTranslation(params.translation, params.signal)
  return { results: searchBooks(books, query), source }
}
