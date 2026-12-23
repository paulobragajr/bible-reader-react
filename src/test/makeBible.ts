import { BOOKS } from '../data/books'

export function makeBible(text: string) {
  return BOOKS.map(({ id, abbrev, chapters }) => ({
    abbrev,
    chapters: Array.from({ length: chapters }, (_, index) => [
      id === 19 && index === 22 ? text : 'Texto',
    ]),
  }))
}
