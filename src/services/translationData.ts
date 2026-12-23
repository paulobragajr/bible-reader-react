import localBibleUrl from '../data/pt_tb.json?url'
import { BOOKS } from '../data/books'
import type { BibleBookData, TranslationId } from '../types/bible'

const REVISION = '4df01c77a3d91e261db756e9230a77ad0f0bb582'
const BASE_URL = `https://raw.githubusercontent.com/thiagobodruk/bible/${REVISION}/json`
const LOAD_ERROR = 'Não foi possível carregar esta tradução. Tente novamente ou selecione TB para leitura local.'
let cached: { id: TranslationId; books: BibleBookData[] } | undefined

function translationUrl(id: TranslationId): string {
  const code = id === 'NVIPT' ? 'nvi' : id.toLowerCase()
  return `${BASE_URL}/pt_${code}.json`
}

function validChapter(chapter: unknown): boolean {
  return Array.isArray(chapter) && chapter.length > 0 && chapter.every((text) => typeof text === 'string')
}

function validBible(data: unknown): data is BibleBookData[] {
  if (!Array.isArray(data) || data.length !== BOOKS.length) return false
  return BOOKS.every(({ chapters }, index) => {
    const book = data[index]
    return Array.isArray(book?.chapters) && book.chapters.length === chapters && book.chapters.every(validChapter)
  })
}

async function readBooks(id: TranslationId, signal?: AbortSignal): Promise<unknown> {
  const url = id === 'TB' ? localBibleUrl : translationUrl(id)
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export async function loadTranslation(id: TranslationId, signal?: AbortSignal): Promise<BibleBookData[]> {
  signal?.throwIfAborted()
  if (cached?.id === id) return cached.books
  try {
    const books = await readBooks(id, signal)
    signal?.throwIfAborted()
    if (!validBible(books)) throw new Error('Formato inválido')
    cached = { id, books }
    return books
  } catch (error: unknown) {
    signal?.throwIfAborted()
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error(LOAD_ERROR, { cause: error })
  }
}
