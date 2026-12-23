import type { Book, ParsedReference } from '../types/bible'
import { BOOKS, TRANSLATIONS } from './booksCatalog'

export { BOOKS, TRANSLATIONS }

const REFERENCE_PATTERN = /^((?:[1-3]\s*)?[A-Za-zÀ-ÿ]+)\s+(\d+)(?::(\d+))?$/
const WHITESPACE_PATTERN = /\s+/g
const COMBINING_MARKS_PATTERN = /[\u0300-\u036f]/g

export function getBookById(id: number): Book {
  return BOOKS.find((book) => book.id === id) ?? BOOKS[0]
}

export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(COMBINING_MARKS_PATTERN, '').toLowerCase().trim()
}

function compactText(value: string): string {
  return value.toLowerCase().replace(WHITESPACE_PATTERN, '')
}

function findMatchingBook(rawBookName: string): Book | undefined {
  const exactInput = compactText(rawBookName)
  const normalizedInput = compactText(normalizeText(rawBookName))
  const exactMatch = BOOKS.find(
    (book) => compactText(book.name) === exactInput || compactText(book.abbrev) === exactInput,
  )
  if (exactMatch) {
    return exactMatch
  }
  const normalizedMatch = BOOKS.find(
    (book) =>
      compactText(normalizeText(book.name)) === normalizedInput ||
      compactText(normalizeText(book.abbrev)) === normalizedInput,
  )
  if (normalizedMatch) {
    return normalizedMatch
  }
  return BOOKS.find((book) => compactText(normalizeText(book.name)).startsWith(normalizedInput))
}

export function parseReference(input: string): ParsedReference | null {
  const cleaned = input.trim().replace(WHITESPACE_PATTERN, ' ')
  const match = cleaned.match(REFERENCE_PATTERN)
  if (!match) {
    return null
  }
  const book = findMatchingBook(match[1])
  const chapter = Number(match[2])
  if (!book || chapter < 1 || chapter > book.chapters) {
    return null
  }
  const verse = match[3] ? Number(match[3]) : undefined
  return { bookId: book.id, chapter, verse }
}
