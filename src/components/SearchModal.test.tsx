import { makeBible } from '../test/makeBible'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SearchModal } from './SearchModal'

describe('SearchModal', () => {
  it('não renderiza nada quando fechado', () => {
    const { container } = render(
      <SearchModal open={false} translation="NVIPT" onClose={vi.fn()} onJump={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('exibe atalho direto para referência e navega ao pressionar Enter', async () => {
    const user = userEvent.setup()
    const onJump = vi.fn()
    const onClose = vi.fn()

    render(
      <SearchModal open={true} translation="NVIPT" onClose={onClose} onJump={onJump} />,
    )

    const input = screen.getByPlaceholderText(/Buscar palavra ou ir para referência/i)
    await user.type(input, 'Jo 3:16{Enter}')

    expect(onJump).toHaveBeenCalledWith(43, 3, 16)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('busca resultados na tradução e permite clicar em um versículo retornado', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => makeBible('O Senhor é o meu pastor.'),
      }),
    )

    const user = userEvent.setup()
    const onJump = vi.fn()
    const onClose = vi.fn()

    render(
      <SearchModal open={true} translation="NVIPT" onClose={onClose} onJump={onJump} />,
    )

    const input = screen.getByPlaceholderText(/Buscar palavra ou ir para referência/i)
    await user.type(input, 'pastor')

    await waitFor(() => {
      expect(screen.getByText('O Senhor é o meu pastor.')).toBeVisible()
    })

    await user.click(screen.getByText('O Senhor é o meu pastor.'))
    expect(onJump).toHaveBeenCalledWith(19, 23, 1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
