import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { failSpeech, mockSpeech } from '../test/speech'
import type { ChapterData } from '../types/bible'
import { ChapterAudio } from './ChapterAudio'

const DATA: ChapterData = { translation: 'NVIPT', bookId: 19, chapter: 23, source: 'api', verses: [{ verse: 1, text: 'O Senhor é o meu pastor.' }] }

it('permite ouvir, pausar, continuar e parar a leitura pelo teclado', async () => {
  const { synthesis, utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.tab()
  await user.keyboard('{Enter}')
  expect(utterances[0].text).toBe('Salmos, capítulo 23.')
  expect(screen.getByRole('status')).toHaveTextContent('Lendo este capítulo em voz alta.')
  await user.click(screen.getByRole('button', { name: 'Pausar leitura' }))
  expect(synthesis.pause).toHaveBeenCalledOnce()
  expect(screen.getByRole('status')).toHaveTextContent('Leitura pausada.')
  await user.click(screen.getByRole('button', { name: 'Continuar leitura' }))
  expect(synthesis.resume).toHaveBeenCalledOnce()
  await user.click(screen.getByRole('button', { name: 'Parar leitura' }))
  expect(synthesis.cancel).toHaveBeenCalledOnce()
  expect(screen.getByRole('button', { name: 'Ouvir capítulo' })).toBeVisible()
})

it('exibe erro e oferece nova tentativa', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => failSpeech(utterances[0]))
  expect(screen.getByRole('status')).toHaveTextContent('Não foi possível reproduzir a leitura.')
  await user.click(screen.getByRole('button', { name: 'Tentar ouvir novamente' }))
  expect(utterances).toHaveLength(2)
})

it('explica indisponibilidade em navegadores sem síntese de voz', () => {
  vi.stubGlobal('speechSynthesis', undefined)
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  expect(screen.getByText('Leitura em voz alta indisponível neste navegador.')).toBeVisible()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

it('cancela a reprodução ao remover o controle da tela', async () => {
  const { synthesis } = mockSpeech()
  const user = userEvent.setup()
  const { unmount } = render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  unmount()
  expect(synthesis.cancel).toHaveBeenCalledOnce()
})
