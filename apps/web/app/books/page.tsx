import Image from 'next/image'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

export default async function BooksPage() {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const books = await withUserContext(claims, async (tx) =>
    tx.books.findMany({ orderBy: { created_at: 'desc' }, take: 20 }),
  )

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Daftar Buku</h1>
          <p className="mt-1 text-gray-500">{books.length} buku tersimpan</p>
        </div>
        <a
          href="/books/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
        >
          + Tambah Buku
        </a>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <article
            key={book.id}
            className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition"
          >
            {book.cover_url ? (
              <Image
                src={book.cover_url}
                alt={book.title}
                fill
                className="aspect-[2/3] object-cover group-hover:scale-105 transition duration-300"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            ) : (
              <div className="aspect-[2/3] flex items-center justify-center bg-gray-100">
                <svg
                  className="h-12 w-12 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <title>Placeholder cover</title>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
            <div className="flex-1 p-3 flex flex-col">
              <h2 className="font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition">
                {book.title}
              </h2>
              <p className="mt-1 text-sm text-gray-500 line-clamp-1">
                {book.authors.join(', ') || 'Penulis tidak diketahui'}
              </p>
              <div className="mt-auto flex items-center gap-2 text-xs text-gray-400">
                {book.published_date && <time>{book.published_date}</time>}
              </div>
            </div>
          </article>
        ))}
        {books.length === 0 && (
          <div className="col-span-full text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>Empty state books</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <p className="mt-3 text-gray-500">Belum ada buku.</p>
            <a
              href="/books/new"
              className="mt-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Tambah buku pertama →
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
