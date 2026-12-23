import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookmarksPanel } from './BookmarksPanel'

const sampleBookmark = {
  '19:23:1': {
    key: '19:23:1',
    bookId: 19,
    chapter: 23,
    verse: 1,
    text: 'O Senhor é o meu pastor; nada me faltará.',
    translation: 'NVIPT' as const,
    createdAt: 100,
  },
}

const sampleHighlight = {
  '43:3:16': {
    key: '43:3:16',
    bookId: 43,
    chapter: 3,
    verse: 16,
    color: 'yellow' as const,
    text: 'Porque Deus amou o mundo.',
    translation: 'NVIPT' as const,
    updatedAt: 200,
  },
}

describe('BookmarksPanel', () => {
  it('não renderiza quando fechado', () => {
    const { container } = render(
      <BookmarksPanel
        open={false}
        onClose={vi.fn()}
        bookmarks={{}}
        highlights={{}}
        onJump={vi.fn()}
        onRemoveBookmark={vi.fn()}
        onRemoveHighlight={vi.fn()}
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('exibe mensagens de estado vazio em favoritos e destaques', async () => {
    const user = userEvent.setup()
    render(
      <BookmarksPanel
        open={true}
        onClose={vi.fn()}
        bookmarks={{}}
        highlights={{}}
        onJump={vi.fn()}
        onRemoveBookmark={vi.fn()}
        onRemoveHighlight={vi.fn()}
      />,
    )
    expect(screen.getByText(/Clique em um versículo durante a leitura para favoritar/i)).toBeVisible()
    await user.click(screen.getByRole('tab', { name: /Destaques/i }))
    expect(screen.getByText(/Selecione um versículo e escolha uma cor para destacar/i)).toBeVisible()
  })

  it('exibe favoritos, permite navegar e remover', async () => {
    const user = userEvent.setup()
    const onJump = vi.fn()
    const onClose = vi.fn()
    const onRemoveBookmark = vi.fn()
    render(
      <BookmarksPanel
        open={true}
        onClose={onClose}
        bookmarks={sampleBookmark}
        highlights={{}}
        onJump={onJump}
        onRemoveBookmark={onRemoveBookmark}
        onRemoveHighlight={vi.fn()}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Remover favorito' }))
    expect(onRemoveBookmark).toHaveBeenCalledWith('19:23:1')
    await user.click(screen.getByText('Salmos 23:1'))
    expect(onJump).toHaveBeenCalledWith(19, 23, 1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('alterna para a aba de destaques, permite navegar e remover', async () => {
    const user = userEvent.setup()
    const onJump = vi.fn()
    const onRemoveHighlight = vi.fn()
    render(
      <BookmarksPanel
        open={true}
        onClose={vi.fn()}
        bookmarks={{}}
        highlights={sampleHighlight}
        onJump={onJump}
        onRemoveBookmark={vi.fn()}
        onRemoveHighlight={onRemoveHighlight}
      />,
    )
    await user.click(screen.getByRole('tab', { name: /Destaques/i }))
    expect(screen.getByText('Porque Deus amou o mundo.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Remover destaque' }))
    expect(onRemoveHighlight).toHaveBeenCalledWith('43:3:16')
    await user.click(screen.getByText('João 3:16'))
    expect(onJump).toHaveBeenCalledWith(43, 3, 16)
  })
})
