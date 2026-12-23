import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { getBookById, TRANSLATIONS } from '../data/books'
import { Reader } from './Reader'

function makeProps(overrides: Partial<ComponentProps<typeof Reader>> = {}): ComponentProps<typeof Reader> {
  return {
    book: getBookById(19),
    chapter: 23,
    translation: TRANSLATIONS[0],
    data: {
      translation: 'NVIPT',
      bookId: 19,
      chapter: 23,
      source: 'api',
      verses: [
        { verse: 1, text: 'O Senhor é o meu pastor; nada me faltará.' },
        { verse: 2, text: 'Deitar-me faz em verdes pastos.' },
      ],
    },
    loading: false,
    error: null,
    settings: {
      theme: 'light',
      fontSize: 19,
      lineHeight: 1.85,
      fontFamily: 'serif',
    },
    highlights: {},
    bookmarks: {},
    hasPrev: true,
    hasNext: true,
    onRetry: vi.fn(),
    onPrevChapter: vi.fn(),
    onNextChapter: vi.fn(),
    onToggleBookmark: vi.fn(),
    onSetHighlight: vi.fn(),
    ...overrides,
  }
}

describe('Reader', () => {
  it('exibe o título do capítulo e os versículos carregados', () => {
    render(<Reader {...makeProps()} />)

    expect(screen.getByRole('heading', { name: 'Salmos 23' })).toBeVisible()
    expect(screen.getByText('O Senhor é o meu pastor; nada me faltará.')).toBeVisible()
    expect(screen.getByText('Deitar-me faz em verdes pastos.')).toBeVisible()
  })

  it('exibe estado de carregamento enquanto busca o capítulo', () => {
    render(<Reader {...makeProps({ loading: true, data: null })} />)

    expect(screen.getByLabelText('Carregando capítulo')).toBeVisible()
  })

  it('exibe aviso quando a tradução está embarcada', () => {
    const props = makeProps()
    render(<Reader {...makeProps({ data: { ...props.data!, source: 'local' } })} />)

    expect(
      screen.getByText(/Tradução Brasileira disponível localmente/i),
    ).toBeVisible()
  })

  it('exibe mensagem de erro e permite tentar novamente', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<Reader {...makeProps({ data: null, error: 'Falha ao carregar', onRetry })} />)

    expect(screen.getByText('Falha ao carregar')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('permite favoritar, destacar e copiar um versículo selecionado', async () => {
    const user = userEvent.setup()
    const onToggleBookmark = vi.fn()
    const onSetHighlight = vi.fn()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    render(
      <Reader
        {...makeProps({ onToggleBookmark, onSetHighlight })}
      />,
    )

    await user.click(screen.getByText('O Senhor é o meu pastor; nada me faltará.'))
    await user.click(screen.getByRole('button', { name: 'Favoritar versículo' }))
    await user.click(screen.getByRole('button', { name: 'Destacar em amarelo' }))
    await user.click(screen.getByRole('button', { name: 'Copiar versículo' }))

    expect(onToggleBookmark).toHaveBeenCalledWith({
      verse: 1,
      text: 'O Senhor é o meu pastor; nada me faltará.',
    })
    expect(onSetHighlight).toHaveBeenCalledWith(
      { verse: 1, text: 'O Senhor é o meu pastor; nada me faltará.' },
      'yellow',
    )
    expect(writeText).toHaveBeenCalledWith(
      '"O Senhor é o meu pastor; nada me faltará." — Salmos 23:1 (NVI)',
    )
  })

  it('navega entre capítulos anterior e próximo', async () => {
    const user = userEvent.setup()
    const onPrevChapter = vi.fn()
    const onNextChapter = vi.fn()
    render(<Reader {...makeProps({ onPrevChapter, onNextChapter })} />)

    await user.click(screen.getByRole('button', { name: 'Anterior' }))
    await user.click(screen.getByRole('button', { name: 'Próximo' }))

    expect(onPrevChapter).toHaveBeenCalledTimes(1)
    expect(onNextChapter).toHaveBeenCalledTimes(1)
  })
})
