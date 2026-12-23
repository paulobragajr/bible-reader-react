import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { readerProps } from '../test/readerProps'
import { failSpeech, finishSpeech, mockSpeech, startSpeech } from '../test/speech'
import { Reader } from './Reader'

it('acompanha o versículo falado sem selecionar ou modificar os destaques salvos', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  const props = readerProps()
  props.data!.verses.push({ verse: 3, text: 'Ele refrigera a minha alma.' })
  props.highlights['19:23:1'] = { key: '19:23:1', bookId: 19, chapter: 23, verse: 1, color: 'yellow', text: props.data!.verses[0].text, translation: 'NVIPT', updatedAt: 1 }
  render(<Reader {...props} />)
  const first = screen.getByRole('button', { name: /O Senhor é o meu pastor/ })
  const next = screen.getByRole('button', { name: /Ele refrigera/ })
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => startSpeech(utterances[0]))
  expect(first).not.toHaveAttribute('aria-current')
  act(() => { finishSpeech(utterances[0]); startSpeech(utterances[1]) })
  expect(first).toHaveAttribute('aria-current', 'true')
  expect(first).toHaveAttribute('aria-pressed', 'false')
  expect(first.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', behavior: 'auto' })
  act(() => { finishSpeech(utterances[1]); startSpeech(utterances[2]) })
  expect(first).not.toHaveAttribute('aria-current')
  expect(next).toHaveAttribute('aria-current', 'true')
  act(() => finishSpeech(utterances[2]))
  expect(next).not.toHaveAttribute('aria-current')
  expect(first).toHaveClass('highlight-yellow')
  expect(props.onSetHighlight).not.toHaveBeenCalled()
  expect(props.onToggleBookmark).not.toHaveBeenCalled()
})

it('mantém o versículo indicado durante a pausa e remove ao parar', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<Reader {...readerProps()} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => { finishSpeech(utterances[0]); startSpeech(utterances[1]) })
  const verse = screen.getByRole('button', { name: /O Senhor é o meu pastor/ })
  await user.click(screen.getByRole('button', { name: 'Pausar leitura' }))
  expect(verse).toHaveAttribute('aria-current', 'true')
  await user.click(screen.getByRole('button', { name: 'Continuar leitura' }))
  expect(verse).toHaveAttribute('aria-current', 'true')
  await user.click(screen.getByRole('button', { name: 'Parar leitura' }))
  expect(verse).not.toHaveAttribute('aria-current')
})

it('remove a indicação quando a reprodução falha', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  render(<Reader {...readerProps()} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => { finishSpeech(utterances[0]); startSpeech(utterances[1]) })
  act(() => failSpeech(utterances[1]))
  expect(screen.getByRole('button', { name: /O Senhor é o meu pastor/ })).not.toHaveAttribute('aria-current')
})

it('remove a indicação ao trocar de capítulo e ignora eventos do áudio anterior', async () => {
  const { utterances } = mockSpeech()
  const user = userEvent.setup()
  const props = readerProps()
  const { rerender } = render(<Reader {...props} />)
  await user.click(screen.getByRole('button', { name: 'Ouvir capítulo' }))
  act(() => { finishSpeech(utterances[0]); startSpeech(utterances[1]) })
  const oldStart = utterances[1].onstart!
  rerender(<Reader {...props} chapter={24} />)
  act(() => oldStart.call(utterances[1], new Event('start') as SpeechSynthesisEvent))
  expect(screen.getByRole('button', { name: /O Senhor é o meu pastor/ })).not.toHaveAttribute('aria-current')
  expect(screen.getByRole('button', { name: 'Ouvir capítulo' })).toBeVisible()
})
