import { afterEach, describe, expect, test } from 'bun:test'
import { searchBooks } from '../src/lib/book-search'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env.GOOGLE_BOOKS_API_KEY
})

const olEmpty = () => ({ ok: true, json: async () => ({ docs: [] }) }) as unknown as Response
const googleEmpty = () => ({ ok: false, json: async () => ({}) }) as unknown as Response

describe('searchBooks (Open Library utama + Google Books fallback)', () => {
  test('Open Library dipanggil lebih dulu dan hasilnya dipakai', async () => {
    const urls: string[] = []
    globalThis.fetch = (async (url: string) => {
      urls.push(url)
      return {
        ok: true,
        json: async () => ({
          docs: [{ key: '/works/OL1W', title: 'OL', author_name: ['B'], isbn: ['9780000000001'] }],
        }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('hello')
    expect(urls[0]).toContain('https://openlibrary.org/search.json')
    expect(urls.length).toBe(1) // Google tidak dipanggil saat OL punya hasil
    expect(r[0].source).toBe('openlibrary')
    expect(r[0].openlibrary_id).toBe('/works/OL1W')
  })

  test('fallback Google saat Open Library kosong', async () => {
    let calls = 0
    globalThis.fetch = (async (url: string) => {
      calls++
      if (url.includes('openlibrary')) return olEmpty()
      return {
        ok: true,
        json: async () => ({
          items: [{ id: 'gb-1', volumeInfo: { title: 'G', authors: ['A'] } }],
        }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('x')
    expect(calls).toBe(2)
    expect(r[0].source).toBe('google')
    expect(r[0].google_books_id).toBe('gb-1')
  })

  test('fallback Google saat Open Library error', async () => {
    globalThis.fetch = (async (url: string) => {
      if (url.includes('openlibrary'))
        return { ok: false, json: async () => ({}) } as unknown as Response
      return {
        ok: true,
        json: async () => ({ items: [{ id: 'gb-x', volumeInfo: { title: 'T' } }] }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].google_books_id).toBe('gb-x')
  })

  test('Google keyless: URL tanpa key, map volumeInfo + isbn', async () => {
    globalThis.fetch = (async (url: string) => {
      if (url.includes('openlibrary')) return olEmpty()
      return {
        ok: true,
        json: async () => ({
          items: [
            {
              id: 'gb-1',
              volumeInfo: {
                title: 'Judul',
                authors: ['A'],
                industryIdentifiers: [
                  { type: 'ISBN_10', identifier: '1234567890' },
                  { type: 'ISBN_13', identifier: '9781234567890' },
                ],
                categories: ['Fiction'],
              },
            },
          ],
        }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('hello')
    expect(r[0].isbn10).toBe('1234567890')
    expect(r[0].isbn13).toBe('9781234567890')
    expect(r[0].categories).toEqual(['Fiction'])
  })

  test('Google pakai key server-only bila GOOGLE_BOOKS_API_KEY di-set', async () => {
    process.env.GOOGLE_BOOKS_API_KEY = 'SERVERKEY123'
    let url = ''
    globalThis.fetch = (async (u: string) => {
      url = u
      if (u.includes('openlibrary')) return olEmpty()
      return {
        ok: true,
        json: async () => ({ items: [{ id: 'g', volumeInfo: { title: 'T' } }] }),
      } as unknown as Response
    }) as typeof fetch
    await searchBooks('x')
    expect(url).toContain('key=SERVERKEY123')
  })

  test('Open Library: cover_i -> covers.openlibrary.org; tanpa cover aman', async () => {
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => ({
          docs: [
            {
              key: '/works/OL2W',
              title: 'A',
              author_name: ['B'],
              isbn: ['9780000000002'],
              cover_i: 12345,
            },
            { key: '/works/OL3W', title: 'B', author_name: ['C'], isbn: ['9780000000003'] },
          ],
        }),
      }) as unknown as Response) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].cover_url).toBe('https://covers.openlibrary.org/b/id/12345-M.jpg')
    expect(r[1].cover_url).toBeUndefined()
  })

  test('drop kandidat tanpa identifier', async () => {
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => ({ docs: [{ title: 'no-id', author_name: [] }] }),
      }) as unknown as Response) as typeof fetch
    const r = await searchBooks('x')
    expect(r.length).toBe(0)
  })
})
