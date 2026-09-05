import { describe, it, expect, vi } from 'vitest'
import {
  pickRandomPage,
  pickRandomItem,
  spin,
  NoResultsError,
} from '../src/lib/roulette.js'

describe('pickRandomPage', () => {
  it('devuelve una página dentro de [1, totalPages]', () => {
    expect(pickRandomPage(10, () => 0)).toBe(1)
    expect(pickRandomPage(10, () => 0.99)).toBe(10)
  })

  it('nunca supera el tope de 500 páginas de TMDB', () => {
    expect(pickRandomPage(9999, () => 0.999999)).toBe(500)
  })

  it('trata totales inválidos como 1 página', () => {
    expect(pickRandomPage(0, () => 0.5)).toBe(1)
    expect(pickRandomPage(undefined, () => 0.5)).toBe(1)
  })
})

describe('pickRandomItem', () => {
  it('elige por índice según el rng', () => {
    expect(pickRandomItem(['a', 'b', 'c'], () => 0)).toBe('a')
    expect(pickRandomItem(['a', 'b', 'c'], () => 0.99)).toBe('c')
  })

  it('devuelve null si la lista está vacía o no es lista', () => {
    expect(pickRandomItem([], () => 0)).toBeNull()
    expect(pickRandomItem(undefined, () => 0)).toBeNull()
  })
})

describe('spin', () => {
  const filters = { genres: [28] }

  it('lanza NoResultsError cuando no hay resultados', async () => {
    const discover = vi.fn().mockResolvedValue({ total_results: 0, total_pages: 0, results: [] })
    await expect(spin({ filters, discover })).rejects.toBeInstanceOf(NoResultsError)
    expect(discover).toHaveBeenCalledTimes(1)
  })

  it('con una sola página no vuelve a pedir y elige de esa página', async () => {
    const results = [{ id: 1 }, { id: 2 }]
    const discover = vi.fn().mockResolvedValue({
      total_results: 2,
      total_pages: 1,
      results,
    })
    const picked = await spin({ filters, discover, rng: () => 0.5 })
    expect(discover).toHaveBeenCalledTimes(1)
    expect(results).toContainEqual(picked)
  })

  it('con varias páginas pide una página al azar y elige de ella', async () => {
    const page1 = { total_results: 100, total_pages: 5, results: [{ id: 'p1' }] }
    const page3 = { total_results: 100, total_pages: 5, results: [{ id: 'p3a' }, { id: 'p3b' }] }
    const discover = vi.fn(async (_f, page) => (page === 1 ? page1 : page3))

    // rng: primera llamada elige página (0.5 * 5 => idx 2 => página 3),
    // segunda llamada elige item (0 => primero).
    const rng = vi.fn().mockReturnValueOnce(0.5).mockReturnValueOnce(0)
    const picked = await spin({ filters, discover, rng })

    expect(discover).toHaveBeenCalledWith(filters, 3)
    expect(picked).toEqual({ id: 'p3a' })
  })

  it('si la página elegida viene vacía, cae de vuelta a la primera página', async () => {
    const page1 = { total_results: 100, total_pages: 4, results: [{ id: 'fallback' }] }
    const emptyPage = { total_results: 100, total_pages: 4, results: [] }
    const discover = vi.fn(async (_f, page) => (page === 1 ? page1 : emptyPage))
    const rng = vi.fn().mockReturnValueOnce(0.9).mockReturnValueOnce(0)

    const picked = await spin({ filters, discover, rng })
    expect(picked).toEqual({ id: 'fallback' })
  })
})
