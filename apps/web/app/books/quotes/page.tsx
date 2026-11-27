import Link from 'next/link'
import EmptyState from '../../../src/components/empty-state'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function QuotesPage() {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const quotes = await withUserContext(claims, async (tx) =>
    tx.book_quotes.findMany({ orderBy: { created_at: 'desc' } }),
  )

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Kutipan Buku</h1>
          <p className="mt-1 text-gray-500">{quotes.length} kutipan</p>
        </div>
        <Link
          href="/books/quotes/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
        >
          + Tambah
        </Link>
      </header>

      <div className="space-y-3">
        {quotes.map((quote) => (
          <Link
            key={quote.id}
            href={`/books/quotes/${quote.id}`}
            className="block rounded-lg border border-gray-200 bg-white p-4 hover:bg-gray-50 transition"
          >
            <blockquote className="italic text-gray-900">"{quote.content}"</blockquote>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <cite>Book ID: {quote.book_id}</cite>
              {quote.page_number && <span>Halaman: {quote.page_number}</span>}
              <span>{quote.user_id}</span>
              <time>{quote.created_at.toLocaleDateString()}</time>
            </div>
          </Link>
        ))}
        {quotes.length === 0 && (
          <div className="text-center py-8">
            <EmptyState message="Belum ada kutipan buku." />
            <Link
              href="/books/quotes/new"
              className="mt-3 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Tambah kutipan pertama →
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
