import BookCard, { type BookCardData } from '../../src/components/book-card'
import SearchBar from '../../src/components/search-bar'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'
import { searchBooksServer } from './new/search'

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null

  const { q } = await searchParams
  const query = q?.trim()

  // `/books` membaca `public.books` (koleksi) + `books` Google live saat mencari.
  let cards: BookCardData[]
  if (query) {
    const results = await searchBooksServer(query).catch(() => [])
    cards = results.map((b) => ({
      title: b.title,
      authors: b.authors,
      cover_url: b.cover_url,
      published_date: b.published_date,
    }))
  } else {
    const stored = await withUserContext(session, (tx) =>
      tx.books.findMany({ orderBy: { created_at: 'desc' }, take: 60 }),
    ).catch(() => [])
    cards = stored.map((b) => ({
      id: b.id,
      title: b.title,
      authors: b.authors,
      cover_url: b.cover_url,
      published_date: b.published_date,
      href: `/books/${b.id}`,
    }))
    // Langsung ada display buku: kalau koleksi kosong, tampilkan Google Books live.
    if (cards.length === 0) {
      const picks = await searchBooksServer('subject:fiction').catch(() => [])
      cards = picks.slice(0, 20).map((b) => ({
        title: b.title,
        authors: b.authors,
        cover_url: b.cover_url,
        published_date: b.published_date,
      }))
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daftar Buku</h1>
        <p className="mt-1 text-gray-500">
          {query ? `Hasil pencarian "${query}"` : 'Koleksi kamu + terkini Google Books'}
        </p>
      </header>

      <div className="mb-6 max-w-2xl">
        <SearchBar defaultValue={query ?? ''} />
      </div>
      <div className="mb-4">
        <a
          href="/books/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Tambah ke Koleksi
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c, i) => (
          <BookCard key={c.id ?? `${c.title}-${i}`} book={c} />
        ))}
      </div>
      {cards.length === 0 && (
        <p className="text-center text-gray-500 py-12">Tidak ada hasil. Coba kata kunci lain.</p>
      )}
    </section>
  )
}
