import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BooksPopover } from './BooksPopover'

describe('BooksPopover', () => {
  it('exibe livros do testamento atual e permite alternar entre AT e NT', async () => {
    const user = userEvent.setup()
    render(
      <BooksPopover
        open={true}
        onClose={vi.fn()}
        currentBookId={19}
        currentChapter={23}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByText('Salmos')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Novo Test.' }))

    expect(screen.getByText('João')).toBeVisible()
  })

  it('filtra livros por nome ou abreviação e exibe mensagem quando não encontra', async () => {
    const user = userEvent.setup()
    render(
      <BooksPopover
        open={true}
        onClose={vi.fn()}
        currentBookId={1}
        currentChapter={1}
        onSelect={vi.fn()}
      />,
    )

    const input = screen.getByPlaceholderText('Filtrar livro...')
    await user.type(input, 'apoc')
    expect(screen.getByText('Apocalipse')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Limpar filtro' }))
    await user.type(input, 'xyz')
    expect(screen.getByText('Nenhum livro encontrado.')).toBeVisible()
  })

  it('seleciona um livro, exibe seus capítulos e aciona onSelect ao clicar em um capítulo', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onClose = vi.fn()
    render(
      <BooksPopover
        open={true}
        onClose={onClose}
        currentBookId={19}
        currentChapter={23}
        onSelect={onSelect}
      />,
    )

    await user.click(screen.getByRole('button', { name: /Salmos/i }))
    expect(screen.getByRole('heading', { name: 'Salmos' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: '1' }))
    expect(onSelect).toHaveBeenCalledWith(19, 1)
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Livros' }))
    expect(screen.getByText('Livros da Bíblia')).toBeVisible()
  })
  it('mantém o foco no popup e permite fechar pelo botão e pelo fundo', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<BooksPopover open={true} onClose={onClose} currentBookId={19} currentChapter={23} onSelect={vi.fn()} />)
    const close = screen.getByRole('button', { name: 'Fechar livros' })
    const lastBook = screen.getByRole('button', { name: /Malaquias/ })
    lastBook.focus()
    await user.tab()
    expect(close).toHaveFocus()
    await user.tab({ shift: true })
    expect(lastBook).toHaveFocus()
    await user.click(close)
    expect(onClose).toHaveBeenCalledTimes(1)
    const backdrop = screen.getByRole('dialog').previousElementSibling
    expect(backdrop).toBeInstanceOf(HTMLElement)
    await user.click(backdrop as HTMLElement)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

})
