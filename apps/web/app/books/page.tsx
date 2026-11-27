import Image from 'next/image'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

export default async function BooksPage() {
  const session = await getUserClaims()

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <section className="flex w-full max-w-2xl flex-col items-center justify-center p-6">
          <h1 className="text-4xl font-bold tracking-tight">BookRate</h1>
          <p className="mt-4 text-xl text-gray-600">Silakan login untuk melanjutkan.</p>
          <a
            href="/login"
            className="mt-8 inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Login
          </a>
        </section>
      </main>
    )
  }

  const claims = session

  // `/books` membaca `public.books` (bukan `book_tags`).
  const books = await withUserContext(claims, async (tx) => {
    return tx.books.findMany({ orderBy: { created_at: 'desc' }, take: 20 })
  })

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <section className="flex w-full max-w-2xl flex-col items-center justify-center p-6">
        <h1 className="text-4xl font-bold tracking-tight">BookRate</h1>
        <p className="mt-4 text-xl text-gray-600">Daftar Buku</p>
        <div className="mt-8 flex flex-col gap-2">
          {books.map((book) => (
            <div
              key={book.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200"
            >
              <div>
                <span className="font-medium">{book.title}</span>
                <span className="block text-sm text-gray-500">{book.authors.join(', ')}</span>
              </div>
              {book.cover_url ? (
                <Image
                  src={book.cover_url}
                  alt={book.title}
                  width={32}
                  height={48}
                  className="object-cover"
                />
              ) : null}
            </div>
          ))}
          {books.length === 0 && <p className="text-gray-500">Belum ada buku.</p>}
        </div>
      </section>
    </main>
  )
}
