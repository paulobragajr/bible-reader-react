import { expect, it, vi } from 'vitest'
import { failSpeech, finishSpeech, mockSpeech } from '../test/speech'
import { ChapterSpeech, supportsSpeech } from './chapterSpeech'

it('lê o conteúdo em sequência com voz brasileira e encerra ao terminar', () => {
  const { utterances } = mockSpeech()
  const onChange = vi.fn()
  new ChapterSpeech(onChange).toggle(['Salmos 23.', 'O Senhor é o meu pastor.'])
  expect(utterances[0].text).toBe('Salmos 23.')
  expect(utterances[0].lang).toBe('pt-BR')
  expect(utterances[0].voice?.lang).toBe('pt-BR')
  finishSpeech(utterances[0])
  expect(utterances[1].text).toBe('O Senhor é o meu pastor.')
  finishSpeech(utterances[1])
  expect(onChange).toHaveBeenLastCalledWith('idle')
})

it.each([{ languages: ['pt-PT'], expected: 'pt-PT' }, { languages: [], expected: null }])('usa voz portuguesa ou a seleção automática ($expected)', ({ languages, expected }) => {
  const { utterances } = mockSpeech(languages)
  new ChapterSpeech(vi.fn()).toggle(['Texto.'])
  expect(utterances[0].voice?.lang ?? null).toBe(expected)
})

it('ignora eventos atrasados após parar e reinicia desde o início', () => {
  const { synthesis, utterances } = mockSpeech()
  const playback = new ChapterSpeech(vi.fn())
  playback.toggle(['Primeiro.', 'Segundo.'])
  const oldEnd = utterances[0].onend!
  const oldError = utterances[0].onerror!
  playback.stop()
  oldEnd.call(utterances[0], new Event('end') as SpeechSynthesisEvent)
  oldError.call(utterances[0], new Event('error') as SpeechSynthesisErrorEvent)
  expect(utterances).toHaveLength(1)
  expect(synthesis.cancel).toHaveBeenCalledOnce()
  synthesis.paused = true
  playback.toggle(['Primeiro.', 'Segundo.'])
  expect(utterances[1].text).toBe('Primeiro.')
  expect(synthesis.resume).toHaveBeenCalledOnce()
})

it('informa falha de reprodução e permite tentar novamente', () => {
  const { utterances } = mockSpeech()
  const onChange = vi.fn()
  const playback = new ChapterSpeech(onChange)
  playback.toggle(['Texto.'])
  failSpeech(utterances[0])
  expect(onChange).toHaveBeenLastCalledWith('error')
  playback.toggle(['Texto.'])
  expect(utterances).toHaveLength(2)
  expect(onChange).toHaveBeenLastCalledWith('speaking')
})

it('trata falhas síncronas do sintetizador', () => {
  const { synthesis } = mockSpeech()
  const onChange = vi.fn()
  const playback = new ChapterSpeech(onChange)
  synthesis.speak.mockImplementationOnce(() => { throw new Error('indisponível') })
  playback.toggle(['Texto.'])
  expect(onChange).toHaveBeenLastCalledWith('error')
  playback.toggle(['Texto.'])
  synthesis.pause.mockImplementationOnce(() => { throw new Error('indisponível') })
  playback.toggle(['Texto.'])
  expect(onChange).toHaveBeenLastCalledWith('error')
})

it('ignora conteúdo vazio e navegadores sem suporte', () => {
  const { synthesis } = mockSpeech()
  const playback = new ChapterSpeech(vi.fn())
  playback.toggle([])
  expect(synthesis.speak).not.toHaveBeenCalled()
  vi.stubGlobal('speechSynthesis', undefined)
  expect(supportsSpeech()).toBe(false)
  playback.toggle(['Texto.'])
  vi.stubGlobal('speechSynthesis', synthesis)
  vi.stubGlobal('SpeechSynthesisUtterance', undefined)
  expect(supportsSpeech()).toBe(false)
})
