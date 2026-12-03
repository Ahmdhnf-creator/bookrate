import { afterEach, describe, expect, test } from 'bun:test'
import { searchBooks } from '../src/lib/book-search'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.GOOGLE_BOOKS_API_KEY
})

const ol = (docs: unknown[]) => ({ ok: true, json: async () => ({ docs }) }) as unknown as Response
const olFail = () => ({ ok: false, json: async () => ({}) }) as unknown as Response

describe('searchBooks (Open Library ONLY)', () => {
  test('Open Library dipanggil sekali; tidak ada Google fallback', async () => {
    const urls: string[] = []
    globalThis.fetch = (async (url: string) => {
      urls.push(url)
      return ol([{ key: '/works/OL1W', title: 'OL', author_name: ['B'], isbn: ['9780000000001'] }])
    }) as typeof fetch
    const r = await searchBooks('hello')
    expect(urls[0]).toContain('https://openlibrary.org/search.json')
    expect(urls.length).toBe(1)
    expect(urls.join(' ')).not.toContain('googleapis.com')
    expect(r[0].source).toBe('openlibrary')
    expect(r[0].openlibrary_id).toBe('/works/OL1W')
    expect(r[0].isbn13).toBe('9780000000001')
    expect(r[0].categories).toEqual([])
  })

  test('Open Library kosong → [] tanpa fallback Google', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls++
      return ol([])
    }) as typeof fetch
    expect(await searchBooks('x')).toEqual([])
    expect(calls).toBe(1)
  })

  test('Open Library error → [] tanpa fallback Google', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls++
      return olFail()
    }) as typeof fetch
    expect(await searchBooks('x')).toEqual([])
    expect(calls).toBe(1)
  })

  test('cover_i -> covers.openlibrary.org; tanpa cover aman', async () => {
    globalThis.fetch = (async () =>
      ol([
        {
          key: '/works/OL2W',
          title: 'A',
          author_name: ['B'],
          isbn: ['9780000000002'],
          cover_i: 12345,
        },
        { key: '/works/OL3W', title: 'B', author_name: ['C'], isbn: ['9780000000003'] },
      ])) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].cover_url).toBe('https://covers.openlibrary.org/b/id/12345-M.jpg')
    expect(r[1].cover_url).toBeUndefined()
  })

  test('first_publish_year → published_date string', async () => {
    globalThis.fetch = (async () =>
      ol([
        {
          key: '/works/OL9W',
          title: 'T',
          author_name: [],
          first_publish_year: 1999,
          isbn: ['9780000000009'],
        },
      ])) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].published_date).toBe('1999')
  })

  test('Open Library transport rejection → [] tanpa fallback Google', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls++
      throw new Error('network')
    }) as typeof fetch
    expect(await searchBooks('x')).toEqual([])
    expect(calls).toBe(1)
  })

  test('Open Library invalid JSON → []', async () => {
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => {
          throw new Error('bad json')
        },
      }) as unknown as Response) as typeof fetch
    expect(await searchBooks('x')).toEqual([])
  })

  test('drop kandidat tanpa identifier', async () => {
    globalThis.fetch = (async () => ol([{ title: 'no-id', author_name: [] }])) as typeof fetch
    expect(await searchBooks('x')).toEqual([])
  })

  test('GOOGLE_BOOKS_API_KEY tidak dipakai', async () => {
    process.env.GOOGLE_BOOKS_API_KEY = 'SHOULD_NOT_LEAK'
    let url = ''
    globalThis.fetch = (async (u: string) => {
      url = u
      return ol([{ key: '/works/OL1W', title: 'T', isbn: ['9780000000001'] }])
    }) as typeof fetch
    await searchBooks('x')
    expect(url).not.toContain('SHOULD_NOT_LEAK')
    expect(url).not.toContain('key=')
  })
})
