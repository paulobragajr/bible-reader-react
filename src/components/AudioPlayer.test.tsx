import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { AUDIO_STORAGE_KEY } from '../constants/audio'
import { finishSpeech, mockSpeech, startSpeech } from '../test/speech'
import type { ChapterData } from '../types/bible'
import { ChapterAudio } from './ChapterAudio'

const DATA: ChapterData = { translation: 'NVIPT', bookId: 19, chapter: 23, source: 'api', verses: [{ verse: 1, text: 'O Senhor é o meu pastor.' }] }

it('mostra o player durante a reprodução e a pausa, com a referência atual', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  expect(screen.queryByRole('region', { name: 'Reprodutor de áudio' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  const player = screen.getByRole('region', { name: 'Reprodutor de áudio' })
  expect(within(player).getByText('Salmos 23')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Pausar leitura' })).toHaveFocus()
  act(() => { finishSpeech(utterances[0]); startSpeech(utterances[1]) })
  expect(within(player).getByText('Salmos 23:1')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Pausar leitura' }))
  expect(player).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Parar leitura' }))
  expect(screen.queryByRole('region', { name: 'Reprodutor de áudio' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Ouvir capítulo' })).toHaveFocus()
})

it('permite ajustar voz e velocidade e aplica as escolhas ao próximo versículo', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  await user.click(screen.getByRole('button', { name: 'Configurações de áudio' }))
  const voices = screen.getByRole('combobox', { name: 'Voz de leitura' })
  expect(voices).toHaveFocus()
  expect(within(voices).queryByRole('option', { name: /en-US/ })).not.toBeInTheDocument()
  await user.selectOptions(voices, 'pt-PT')
  await user.selectOptions(screen.getByRole('combobox', { name: 'Velocidade' }), '1.5')
  expect(JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY)!)).toEqual({ rate: 1.5, voiceURI: 'pt-PT' })
  act(() => finishSpeech(utterances[0]))
  expect(utterances[1].voice?.lang).toBe('pt-PT')
  expect(utterances[1].rate).toBe(1.5)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('region', { name: 'Opções de áudio' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Configurações de áudio' })).toHaveFocus()
})

it('alterna as velocidades pelo botão e fecha as opções ao clicar fora', async () => {
  mockSpeech()
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  for (const label of ['1,25×', '1,5×', '2×', '0,75×', '1×']) {
    await user.click(screen.getByRole('button', { name: /Velocidade da leitura:/ }))
    expect(screen.getByRole('button', { name: /Velocidade da leitura:/ })).toHaveTextContent(label)
  }
  await user.click(screen.getByRole('button', { name: 'Configurações de áudio' }))
  await user.click(document.body)
  expect(screen.queryByRole('region', { name: 'Opções de áudio' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Pausar leitura' })).toBeVisible()
})

it('recupera as preferências salvas e usa a voz automática se a anterior não existe', async () => {
  const { utterances } = mockSpeech()
  localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ rate: 0.75, voiceURI: 'voz-ausente' }))
  const user = userEvent.setup()
  render(<ChapterAudio data={DATA} bookName="Salmos" />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  expect(utterances[0].rate).toBe(0.75)
  expect(utterances[0].voice?.lang).toBe('pt-BR')
  await user.click(screen.getByRole('button', { name: 'Configurações de áudio' }))
  expect(screen.getByRole('combobox', { name: 'Voz de leitura' })).toHaveValue('')
  expect(screen.getByRole('combobox', { name: 'Velocidade' })).toHaveValue('0.75')
})
