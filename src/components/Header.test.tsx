import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { getBookById } from '../data/books'
import { Header } from './Header'

describe('Header', () => {
  const defaultProps = {
    book: getBookById(19),
    chapter: 23,
    translation: 'NVIPT' as const,
    onTranslationChange: vi.fn(),
    settings: {
      theme: 'light' as const,
      fontSize: 19,
      lineHeight: 1.85,
      fontFamily: 'serif' as const,
    },
    onSettingsChange: vi.fn(),
    onToggleSidebar: vi.fn(),
    onOpenSearch: vi.fn(),
    onOpenBookmarks: vi.fn(),
    savedCount: 2,
  }

  it('exibe a referência atual e permite trocar a tradução', async () => {
    const user = userEvent.setup()
    const onTranslationChange = vi.fn()
    render(<Header {...defaultProps} onTranslationChange={onTranslationChange} />)

    expect(screen.getByText('Salmos 23')).toBeVisible()
    await user.selectOptions(screen.getByLabelText('Selecionar tradução'), 'ARA')

    expect(onTranslationChange).toHaveBeenCalledWith('ARA')
  })

  it('aciona busca, salvos e sidebar', async () => {
    const user = userEvent.setup()
    const onOpenSearch = vi.fn()
    const onOpenBookmarks = vi.fn()
    const onToggleSidebar = vi.fn()
    render(
      <Header
        {...defaultProps}
        onOpenSearch={onOpenSearch}
        onOpenBookmarks={onOpenBookmarks}
        onToggleSidebar={onToggleSidebar}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Abrir navegação de livros' }))
    await user.click(screen.getByRole('button', { name: 'Buscar na Bíblia' }))
    await user.click(screen.getByRole('button', { name: 'Favoritos e destaques' }))

    expect(screen.getAllByRole('button')[0]).toHaveAccessibleName('Buscar na Bíblia')
    expect(onToggleSidebar).toHaveBeenCalledTimes(1)
    expect(onOpenSearch).toHaveBeenCalledTimes(1)
    expect(onOpenBookmarks).toHaveBeenCalledTimes(1)
  })

  it('permite alterar tema, fonte, tamanho e espaçamento no popover de leitura', async () => {
    const user = userEvent.setup()
    const onSettingsChange = vi.fn()
    render(<Header {...defaultProps} onSettingsChange={onSettingsChange} />)

    await user.click(screen.getByRole('button', { name: 'Configurações de leitura' }))
    await user.click(screen.getByRole('button', { name: 'Escuro' }))
    await user.click(screen.getByRole('button', { name: 'Sem serifa' }))
    await user.click(screen.getByRole('button', { name: 'Aumentar fonte' }))
    await user.click(screen.getByRole('button', { name: 'Diminuir fonte' }))
    fireEvent.change(screen.getByRole('slider'), { target: { value: '2.0' } })

    expect(onSettingsChange).toHaveBeenCalledWith({ theme: 'dark' })
    expect(onSettingsChange).toHaveBeenCalledWith({ fontFamily: 'sans' })
    expect(onSettingsChange).toHaveBeenCalledWith({ fontSize: 20 })
    expect(onSettingsChange).toHaveBeenCalledWith({ fontSize: 18 })
    expect(onSettingsChange).toHaveBeenCalledWith({ lineHeight: 2 })
  })
})


it.each(['light', 'dark'] as const)('alterna diretamente a aparência a partir do tema %s', async (theme) => {
  const onSettingsChange = vi.fn()
  const targetTheme = theme === 'dark' ? 'light' : 'dark'
  render(<Header book={getBookById(19)} chapter={23} translation="NVIPT" settings={{ theme, fontSize: 19, lineHeight: 1.85, fontFamily: 'serif' }} onSettingsChange={onSettingsChange} onTranslationChange={vi.fn()} onToggleSidebar={vi.fn()} onOpenSearch={vi.fn()} onOpenBookmarks={vi.fn()} savedCount={0} />)
  await userEvent.click(screen.getByRole('button', { name: theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro' }))
  expect(onSettingsChange).toHaveBeenCalledWith({ theme: targetTheme })
})
