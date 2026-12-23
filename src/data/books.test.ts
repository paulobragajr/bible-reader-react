import { describe, expect, it } from 'vitest'
import { BOOKS, getBookById, normalizeText, parseReference } from './books'

describe('books', () => {
  it('contém os 66 livros do cânon protestante', () => {
    expect(BOOKS).toHaveLength(66)
    expect(BOOKS[0].name).toBe('Gênesis')
    expect(BOOKS[65].name).toBe('Apocalipse')
  })

  describe('getBookById', () => {
    it('retorna o livro correspondente ao id informado', () => {
      expect(getBookById(19).name).toBe('Salmos')
      expect(getBookById(43).name).toBe('João')
    })

    it('retorna Gênesis como fallback quando o id não existe', () => {
      expect(getBookById(999).id).toBe(1)
    })
  })

  describe('normalizeText', () => {
    it('remove acentos, converte para minúsculas e remove espaços extras', () => {
      expect(normalizeText('  Gênesis  ')).toBe('genesis')
      expect(normalizeText('1 Coríntios')).toBe('1 corintios')
    })
  })

  describe('parseReference', () => {
    it('interpreta nome completo com capítulo', () => {
      expect(parseReference('Salmos 23')).toEqual({
        bookId: 19,
        chapter: 23,
        verse: undefined,
      })
    })

    it('interpreta referência abreviada com capítulo e versículo', () => {
      expect(parseReference('Jo 3:16')).toEqual({
        bookId: 43,
        chapter: 3,
        verse: 16,
      })
    })

    it('diferencia Jó de Jo pela acentuação', () => {
      expect(parseReference('Jó 1:1')).toEqual({
        bookId: 18,
        chapter: 1,
        verse: 1,
      })
      expect(parseReference('Jo 3:16')).toEqual({
        bookId: 43,
        chapter: 3,
        verse: 16,
      })
    })

    it('interpreta livros numerados sem acento', () => {
      expect(parseReference('1 corintios 13:4')).toEqual({
        bookId: 46,
        chapter: 13,
        verse: 4,
      })
    })

    it('retorna null quando o capítulo excede o limite do livro', () => {
      expect(parseReference('Salmos 151')).toBeNull()
    })

    it('retorna null quando o texto não corresponde a uma referência válida', () => {
      expect(parseReference('amor')).toBeNull()
      expect(parseReference('LivroInexistente 1')).toBeNull()
    })
  })
})
