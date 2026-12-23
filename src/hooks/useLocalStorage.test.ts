import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage } from './useLocalStorage'

describe('useLocalStorage', () => {
  it('retorna o valor inicial quando a chave não existe no localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('chave_teste', { theme: 'light' }))

    expect(result.current[0]).toEqual({ theme: 'light' })
  })

  it('carrega o valor previamente salvo no localStorage', () => {
    window.localStorage.setItem('chave_salva', JSON.stringify({ theme: 'dark' }))

    const { result } = renderHook(() => useLocalStorage('chave_salva', { theme: 'light' }))

    expect(result.current[0]).toEqual({ theme: 'dark' })
  })

  it('usa o valor inicial quando o JSON salvo é inválido', () => {
    window.localStorage.setItem('chave_corrompida', '{json-invalido')

    const { result } = renderHook(() => useLocalStorage('chave_corrompida', 'padrao'))

    expect(result.current[0]).toBe('padrao')
  })

  it('atualiza o estado e persiste a alteração no localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('contador', 0))

    act(() => {
      result.current[1]((prev) => prev + 2)
    })

    expect(result.current[0]).toBe(2)
    expect(window.localStorage.getItem('contador')).toBe('2')
  })
})
