import { makeBible } from './test/makeBible'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => makeBible('O Senhor é o meu pastor; nada me faltará.'),
      }),
    )
  })

  it('carrega o capítulo inicial e aplica o tema padrão', async () => {
    render(<App />)
    await waitFor(() => {
      expect(screen.getByText('O Senhor é o meu pastor; nada me faltará.')).toBeVisible()
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('permite favoritar, destacar e remover versículo salvo pelo painel', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => {
      expect(screen.getByText('O Senhor é o meu pastor; nada me faltará.')).toBeVisible()
    })
    await user.click(screen.getByText('O Senhor é o meu pastor; nada me faltará.'))
    await user.click(screen.getByRole('button', { name: 'Favoritar versículo' }))
    await user.click(screen.getByRole('button', { name: 'Destacar em amarelo' }))
    await user.click(screen.getByRole('button', { name: 'Favoritos e destaques' }))
    const panel = screen.getByRole('complementary', { name: 'Favoritos e destaques' })
    expect(within(panel).getByRole('tab', { name: /Favoritos \(1\)/i })).toBeVisible()
    expect(within(panel).getByRole('tab', { name: /Destaques \(1\)/i })).toBeVisible()
    await user.click(within(panel).getByRole('button', { name: 'Remover favorito' }))
    expect(within(panel).getByRole('tab', { name: /Favoritos \(0\)/i })).toBeVisible()
    await user.click(within(panel).getByRole('tab', { name: /Destaques \(1\)/i }))
    await user.click(within(panel).getByRole('button', { name: 'Remover destaque' }))
    expect(within(panel).getByRole('tab', { name: /Destaques \(0\)/i })).toBeVisible()
  })

  it('navega entre capítulos com ArrowRight e ArrowLeft', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Salmos 23' })).toBeVisible()
    })
    await user.keyboard('{ArrowRight}')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Salmos 24' })).toBeVisible()
    })
    await user.keyboard('{ArrowLeft}')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Salmos 23' })).toBeVisible()
    })
  })

  it('abre e fecha o modal de busca com Ctrl+K e botão de fechar', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Salmos 23' })).toBeVisible()
    })
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.getByRole('dialog', { name: 'Buscar na Bíblia' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Fechar busca' }))
    expect(screen.queryByRole('dialog', { name: 'Buscar na Bíblia' })).not.toBeInTheDocument()
  })

  it('permite alternar sidebar e atualizar configurações de leitura', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Salmos 23' })).toBeVisible()
    })
    await user.click(screen.getByRole('button', { name: 'Configurações de leitura' }))
    await user.click(screen.getByRole('button', { name: 'Escuro' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    await user.click(screen.getByRole('button', { name: 'Abrir navegação de livros' }))
  })
  it('abre os livros pelo ícone e fecha o popup ao navegar para um capítulo', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.queryByRole('dialog', { name: 'Livros da Bíblia' })).not.toBeInTheDocument()
    const opener = screen.getByRole('button', { name: 'Abrir navegação de livros' })
    await user.click(opener)
    const popup = screen.getByRole('dialog', { name: 'Livros da Bíblia' })
    expect(within(popup).getByRole('textbox')).toHaveFocus()
    await user.click(within(popup).getByRole('button', { name: /Salmos/ }))
    await user.click(within(popup).getByRole('button', { name: '1' }))
    expect(screen.queryByRole('dialog', { name: 'Livros da Bíblia' })).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Salmos 1' })).toBeVisible()
    await user.click(opener)
    expect(screen.getByRole('button', { name: /Salmos/ })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Livros da Bíblia' })).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

})
