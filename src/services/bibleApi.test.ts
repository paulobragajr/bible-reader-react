import localBible from '../data/pt_tb.json?raw'
import { describe, expect, it, vi } from 'vitest'
import { SEARCH_RESULT_LIMIT } from '../constants/reader'
import { makeBible } from '../test/makeBible'
import { fetchChapter, searchScripture } from './bibleApi'

const psalm = { bookId: 19, chapter: 23 }

function serve(data: unknown) {
  const request = vi.fn().mockResolvedValue({ ok: true, json: async () => data })
  vi.stubGlobal('fetch', request)
  return request
}

describe('Traduções em português', () => {
  it('reutiliza a edição para busca e leitura sem misturar traduções', async () => {
    const request = serve(makeBible('<b>Canção</b>'))
    const chapter = await fetchChapter({ ...psalm, translation: 'NVIPT' })
    expect(request.mock.calls[0][0]).toMatch(/\/pt_nvi.json$/)
    expect(chapter.verses).toEqual([{ verse: 1, text: 'Canção' }])
    const search = await searchScripture({ translation: 'NVIPT', query: ' CANCAO ' })
    expect(search.results).toEqual([{ ...psalm, verse: 1, text: 'Canção' }])
    expect(request).toHaveBeenCalledTimes(1)
    const next = serve(makeBible('Outro texto'))
    const other = await fetchChapter({ ...psalm, translation: 'NVI2011' })
    expect(next.mock.calls[0][0]).toMatch(/\/pt_nvi2011.json$/)
    expect(other.verses[0].text).toBe('Outro texto')
  })

  it('usa o arquivo embarcado até o último capítulo', async () => {
    const request = serve(JSON.parse(localBible))
    const result = await fetchChapter({ translation: 'TB', bookId: 66, chapter: 22 })
    expect(request.mock.calls[0][0]).toContain('pt_tb.json')
    expect(result.source).toBe('local')
    expect(result.verses.at(-1)?.verse).toBe(21)
    const matches = await searchScripture({ translation: 'TB', query: 'Deus' })
    expect(matches.results).toHaveLength(SEARCH_RESULT_LIMIT)
    await expect(fetchChapter({ translation: 'TB', bookId: 66, chapter: 23 })).rejects.toThrow('indisponível')
  })

  it('ignora buscas curtas', async () => {
    const response = await searchScripture({ translation: 'ARA', query: 'a' })
    expect(response.results).toEqual([])
  })

  it('rejeita dados incompletos e permite tentar novamente', async () => {
    const request = serve([])
    request.mockResolvedValueOnce({ ok: false, status: 404 })
    const params = { ...psalm, translation: 'ACF' as const }
    await expect(fetchChapter(params)).rejects.toThrow('selecione TB')
    await expect(fetchChapter(params)).rejects.toThrow('selecione TB')
  })

  it('respeita cancelamento sem trocar a tradução', async () => {
    const controller = new AbortController()
    controller.abort()
    const pending = fetchChapter({ ...psalm, translation: 'ARA', signal: controller.signal })
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
})
