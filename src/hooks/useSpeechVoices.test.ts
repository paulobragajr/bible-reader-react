import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { mockSpeech } from '../test/speech'
import { useSpeechVoices } from './useSpeechVoices'

it('atualiza as vozes em português quando o navegador as disponibiliza e remove a assinatura', () => {
  const { synthesis } = mockSpeech([])
  const removeListener = vi.spyOn(synthesis, 'removeEventListener')
  const { result, unmount } = renderHook(useSpeechVoices)
  expect(result.current).toEqual([])
  synthesis.getVoices.mockReturnValue([{ lang: 'pt-BR', name: 'Voz brasileira', voiceURI: 'brasileira' } as SpeechSynthesisVoice])
  act(() => { synthesis.dispatchEvent(new Event('voiceschanged')) })
  expect(result.current.map((voice) => voice.name)).toEqual(['Voz brasileira'])
  unmount()
  expect(removeListener).toHaveBeenCalledWith('voiceschanged', expect.any(Function))
})

it('retorna uma lista vazia quando o navegador não suporta síntese de voz', () => {
  vi.stubGlobal('speechSynthesis', undefined)
  const { result } = renderHook(useSpeechVoices)
  expect(result.current).toEqual([])
})
