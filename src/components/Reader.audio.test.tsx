import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { getBookById, TRANSLATIONS } from '../data/books'
import { finishSpeech, mockSpeech } from '../test/speech'
import { readerProps } from '../test/readerProps'
import { Reader } from './Reader'

it('lê os versículos exibidos sem incluir os controles da página', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<Reader {...readerProps()} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => finishSpeech(utterances[0]))
  expect(utterances[1].text).toBe('O Senhor é o meu pastor.')
  act(() => finishSpeech(utterances[1]))
  expect(screen.getByRole('button', { name: 'Ouvir capítulo' })).toBeVisible()
})

it.each(['chapter', 'book', 'translation'] as const)('interrompe a leitura ao trocar $0', async (field) => {
  const { synthesis } = mockSpeech()
  const user = userEvent.setup()
  const props = readerProps()
  const { rerender } = render(<Reader {...props} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  const changed = { chapter: { chapter: 24 }, book: { book: getBookById(43) }, translation: { translation: TRANSLATIONS[1] } }
  rerender(<Reader {...props} {...changed[field]} />)
  expect(synthesis.cancel).toHaveBeenCalledOnce()
  expect(screen.getByRole('button', { name: 'Ouvir capítulo' })).toBeVisible()
  expect(synthesis.speak).toHaveBeenCalledOnce()
})

it.each([{ loading: true }, { error: 'Falha' }, { data: null }, { data: { ...readerProps().data!, verses: [] } }])('oculta a leitura quando não há texto disponível (%j)', (change) => {
  mockSpeech()
  render(<Reader {...readerProps()} {...change} />)
  expect(screen.queryByRole('button', { name: 'Ouvir capítulo' })).not.toBeInTheDocument()
})

it('interrompe a leitura ao iniciar o carregamento de outro texto', async () => {
  const { synthesis } = mockSpeech()
  const user = userEvent.setup()
  const props = readerProps()
  const { rerender } = render(<Reader {...props} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  rerender(<Reader {...props} loading />)
  expect(synthesis.cancel).toHaveBeenCalledOnce()
  expect(screen.queryByRole('button', { name: 'Pausar leitura' })).not.toBeInTheDocument()
})
