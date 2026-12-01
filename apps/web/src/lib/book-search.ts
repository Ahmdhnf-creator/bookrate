export type BookCandidate = {
  source: 'google' | 'openlibrary'
  google_books_id?: string
  openlibrary_id?: string
  isbn10?: string
  isbn13?: string
  title: string
  authors: string[]
  description?: string
  publisher?: string
  published_date?: string
  cover_url?: string
  categories: string[]
}

function hasIdentifier(c: BookCandidate): boolean {
  return Boolean(c.google_books_id || c.openlibrary_id || c.isbn10 || c.isbn13)
}

function pickIsbn(
  ids: { type: string; identifier: string }[] | undefined,
  type: string,
): string | undefined {
  return ids?.find((i) => i.type === type)?.identifier
}

async function searchGoogle(q: string): Promise<BookCandidate[]> {
  // Keyless (PRD FR-03): TIDAK ada API secret di client; TIDAK ada proxy MVP.
  // Keyless default; opsional server-only key (GOOGLE_BOOKS_API_KEY) untuk kuota harian Google.
  // File ini hanya dipakai server-side (server action); JANGAN impor key di komponen client.
  const key = process.env.GOOGLE_BOOKS_API_KEY
  const keyParam = key ? `&key=${encodeURIComponent(key)}` : ''
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=20${keyParam}`
  const res = await fetch(url)
  if (!res.ok) return []
  const data = (await res.json()) as {
    items?: { id: string; volumeInfo?: Record<string, unknown> }[]
  }
  const items = data.items ?? []
  return items
    .map((it) => {
      const v = it.volumeInfo ?? {}
      const ids = v.industryIdentifiers as { type: string; identifier: string }[] | undefined
      const c: BookCandidate = {
        source: 'google',
        google_books_id: it.id || undefined,
        isbn10: pickIsbn(ids, 'ISBN_10'),
        isbn13: pickIsbn(ids, 'ISBN_13'),
        title: (v.title as string) ?? '',
        authors: (v.authors as string[]) ?? [],
        description: v.description as string | undefined,
        publisher: v.publisher as string | undefined,
        published_date: v.publishedDate as string | undefined, // teks; bisa parsial
        cover_url: (v.imageLinks as { thumbnail?: string } | undefined)?.thumbnail,
        categories: (v.categories as string[]) ?? [],
      }
      return c
    })
    .filter(hasIdentifier)
}

async function searchOpenLibrary(q: string): Promise<BookCandidate[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=20`
  const res = await fetch(url)
  if (!res.ok) return []
  const data = (await res.json()) as { docs?: Record<string, unknown>[] }
  return (data.docs ?? [])
    .map((d) => {
      const isbns = d.isbn as string[] | undefined
      const key = d.key as string | undefined
      const c: BookCandidate = {
        source: 'openlibrary',
        openlibrary_id: key,
        isbn13: isbns?.find((i) => i.length === 13),
        isbn10: isbns?.find((i) => i.length === 10),
        title: (d.title as string) ?? '',
        authors: (d.author_name as string[]) ?? [],
        published_date: d.first_publish_year ? String(d.first_publish_year) : undefined,
        cover_url: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : undefined,
        categories: [],
      }
      return c
    })
    .filter(hasIdentifier)
}

/** Open Library sebagai sumber utama; Google Books fallback saat kosong/gagal. */
export async function searchBooks(q: string): Promise<BookCandidate[]> {
  try {
    const ol = await searchOpenLibrary(q)
    if (ol.length > 0) return ol
  } catch {
    // fallback ke Google
  }
  return searchGoogle(q)
}
