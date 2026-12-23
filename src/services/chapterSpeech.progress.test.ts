import { expect, it, vi } from 'vitest'
import { failSpeech, finishSpeech, mockSpeech, startSpeech } from '../test/speech'
import { ChapterSpeech } from './chapterSpeech'

it('informa o parágrafo apenas quando a fala começa e limpa ao finalizar', () => {
  const { utterances } = mockSpeech()
  const onProgress = vi.fn()
  new ChapterSpeech(vi.fn(), onProgress).toggle(['Título.', 'Versículo.'])
  expect(onProgress).not.toHaveBeenCalled()
  startSpeech(utterances[0])
  expect(onProgress).toHaveBeenLastCalledWith(0)
  finishSpeech(utterances[0])
  startSpeech(utterances[1])
  expect(onProgress).toHaveBeenLastCalledWith(1)
  finishSpeech(utterances[1])
  expect(onProgress).toHaveBeenLastCalledWith(null)
})

it('mantém a posição na pausa e limpa ao parar', () => {
  const { utterances } = mockSpeech()
  const onProgress = vi.fn()
  const playback = new ChapterSpeech(vi.fn(), onProgress)
  playback.toggle(['Versículo.'])
  startSpeech(utterances[0])
  playback.toggle(['Versículo.'])
  expect(onProgress).toHaveBeenLastCalledWith(0)
  playback.toggle(['Versículo.'])
  expect(onProgress).toHaveBeenLastCalledWith(0)
  playback.stop()
  expect(onProgress).toHaveBeenLastCalledWith(null)
})

it('limpa a posição em caso de erro', () => {
  const { utterances } = mockSpeech()
  const onProgress = vi.fn()
  new ChapterSpeech(vi.fn(), onProgress).toggle(['Versículo.'])
  startSpeech(utterances[0])
  failSpeech(utterances[0])
  expect(onProgress).toHaveBeenLastCalledWith(null)
})

it('ignora início atrasado de falas canceladas ou já concluídas', () => {
  const { utterances } = mockSpeech()
  const onProgress = vi.fn()
  const playback = new ChapterSpeech(vi.fn(), onProgress)
  playback.toggle(['Título.', 'Versículo.'])
  const oldStart = utterances[0].onstart!
  finishSpeech(utterances[0])
  oldStart.call(utterances[0], new Event('start') as SpeechSynthesisEvent)
  expect(onProgress).not.toHaveBeenCalled()
  const canceledStart = utterances[1].onstart!
  playback.stop()
  onProgress.mockClear()
  canceledStart.call(utterances[1], new Event('start') as SpeechSynthesisEvent)
  expect(onProgress).not.toHaveBeenCalled()
})
