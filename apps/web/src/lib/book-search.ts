export type BookCandidate = {
  source: 'openlibrary'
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
  return Boolean(c.openlibrary_id || c.isbn10 || c.isbn13)
}

async function searchOpenLibrary(q: string): Promise<BookCandidate[]> {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=20`
  try {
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
          cover_url: d.cover_i
            ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
            : undefined,
          categories: [],
        }
        return c
      })
      .filter(hasIdentifier)
  } catch {
    // Open Library gagal (transport/parse) → []; tidak fallback Google.
    return []
  }
}

/** Open Library sebagai satu-satunya sumber pencarian buku. */
export async function searchBooks(q: string): Promise<BookCandidate[]> {
  return searchOpenLibrary(q)
}
