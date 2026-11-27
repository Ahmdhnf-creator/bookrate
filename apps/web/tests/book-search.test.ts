import { afterEach, describe, expect, test } from 'bun:test'
import { searchBooks } from '../src/lib/book-search'

const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

describe('searchBooks (Google Books keyless + Open Library fallback)', () => {
  test('Google Books keyless: URL tanpa key, map volumeInfo + isbn', async () => {
    delete process.env.GOOGLE_BOOKS_API_KEY
    let calledUrl = ''
    globalThis.fetch = (async (url: string) => {
      calledUrl = url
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
    expect(calledUrl).toContain('https://www.googleapis.com/books/v1/volumes')
    expect(calledUrl).not.toContain('key=')
    expect(r.length).toBe(1)
    expect(r[0].google_books_id).toBe('gb-1')
    expect(r[0].isbn10).toBe('1234567890')
    expect(r[0].isbn13).toBe('9781234567890')
    expect(r[0].authors).toEqual(['A'])
  })

  test('fallback Open Library kalau Google kosong/error', async () => {
    let calls = 0
    globalThis.fetch = (async (url: string) => {
      calls++
      if (url.includes('googleapis'))
        return { ok: false, json: async () => ({}) } as unknown as Response
      return {
        ok: true,
        json: async () => ({
          docs: [{ key: '/works/OL1W', title: 'OL', author_name: ['B'], isbn: ['9780000000001'] }],
        }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('x')
    expect(calls).toBe(2)
    expect(r[0].source).toBe('openlibrary')
    expect(r[0].title).toBe('OL')
    expect(r[0].isbn13 ?? r[0].isbn10).toBe('9780000000001')
  })

  test('drop kandidat tanpa identifier apa pun (books_has_identifier)', async () => {
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => ({ items: [{ id: '', volumeInfo: { title: 'no-id', authors: [] } }] }),
      }) as unknown as Response) as typeof fetch
    const r = await searchBooks('x')
    expect(r.length).toBe(0)
  })

  test('partial metadata aman (authors/categories kosong, published_date teks)', async () => {
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => ({
          items: [{ id: 'gb-2', volumeInfo: { title: 'T', publishedDate: '2020' } }],
        }),
      }) as unknown as Response) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].authors).toEqual([])
    expect(r[0].categories).toEqual([])
    expect(r[0].published_date).toBe('2020')
    expect(r[0].google_books_id).toBe('gb-2')
  })

  test('Google keyless TANPA key bila GOOGLE_BOOKS_API_KEY kosong', async () => {
    delete process.env.GOOGLE_BOOKS_API_KEY
    let url = ''
    globalThis.fetch = (async (u: string) => {
      url = u
      return {
        ok: true,
        json: async () => ({ items: [{ id: 'g', volumeInfo: { title: 'T' } }] }),
      } as unknown as Response
    }) as typeof fetch
    await searchBooks('x')
    expect(url).not.toContain('key=')
  })

  test('pakai key server-only bila GOOGLE_BOOKS_API_KEY di-set', async () => {
    process.env.GOOGLE_BOOKS_API_KEY = 'SERVERKEY123'
    let url = ''
    globalThis.fetch = (async (u: string) => {
      url = u
      return {
        ok: true,
        json: async () => ({ items: [{ id: 'g', volumeInfo: { title: 'T' } }] }),
      } as unknown as Response
    }) as typeof fetch
    await searchBooks('x')
    expect(url).toContain('key=SERVERKEY123')
    delete process.env.GOOGLE_BOOKS_API_KEY
  })

  test('Open Library fallback memetakan cover_i -> covers.openlibrary.org', async () => {
    globalThis.fetch = (async (url: string) => {
      if (url.includes('googleapis'))
        return { ok: false, json: async () => ({}) } as unknown as Response
      return {
        ok: true,
        json: async () => ({
          docs: [
            {
              key: '/works/OL1W',
              title: 'OL',
              author_name: ['B'],
              isbn: ['9780000000001'],
              cover_i: 12345,
            },
          ],
        }),
      } as unknown as Response
    }) as typeof fetch
    const r = await searchBooks('x')
    expect(r[0].cover_url).toBe('https://covers.openlibrary.org/b/id/12345-M.jpg')
  })
})
