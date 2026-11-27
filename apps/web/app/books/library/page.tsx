import BookCard from '../../../src/components/book-card'
import EmptyState from '../../../src/components/empty-state'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { status } = await searchParams

  const entries = await withUserContext(session, async (tx) => {
    const lib = await tx.library_entries.findMany({
      where: {
        user_id: session.sub,
        ...(status ? { status: status as 'WANT_TO_READ' | 'READING' | 'FINISHED' } : {}),
      },
      orderBy: { updated_at: 'desc' },
    })
    const books = await Promise.all(
      lib.map((l) => tx.books.findUnique({ where: { id: l.book_id } }).catch(() => null)),
    )
    return lib
      .map((l, i) => ({ ...l, book: books[i] }))
      .filter((x): x is typeof x & { book: NonNullable<typeof x.book> } => x.book != null)
  }).catch(() => [])

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Library</h1>
        <p className="mt-1 text-gray-500">{entries.length} buku</p>
      </header>
      <nav className="mb-4 flex gap-2 text-sm">
        <a
          href="/books/library"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          All my books
        </a>
        <a
          href="/books/library?status=WANT_TO_READ"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Want to Read
        </a>
        <a
          href="/books/library?status=FINISHED"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Read
        </a>
      </nav>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {entries.map((e) => (
          <BookCard
            key={e.id}
            book={{
              id: e.book.id,
              title: e.book.title,
              authors: e.book.authors,
              cover_url: e.book.cover_url,
              href: `/books/${e.book.id}`,
            }}
          />
        ))}
      </div>
      {entries.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          Belum ada buku.{' '}
          <a href="/books" className="text-blue-600 hover:underline">
            Cari buku
          </a>
          .
        </p>
      )}
    </section>
  )
}
