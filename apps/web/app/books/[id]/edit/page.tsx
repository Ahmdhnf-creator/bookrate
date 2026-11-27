import Link from 'next/link'
import { withUserContext } from '../../../../src/lib/db'
import { getUserClaims } from '../../../../src/lib/supabase'

export default async function EditBookPage({ params }: { params: { id: string } }) {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const book = await withUserContext(claims, async (tx) =>
    tx.books.findUnique({ where: { id: params.id } }),
  )

  if (!book) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Buku tidak ditemukan</h1>
        <Link
          href="/books"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Kembali ke daftar
        </Link>
      </section>
    )
  }

  async function updateBook(formData: FormData) {
    const getStr = (key: string) => (formData.get(key) as string) ?? ''
    await withUserContext(claims, async (tx) =>
      tx.books.update({
        where: { id: params.id },
        data: {
          title: getStr('title'),
          authors: getStr('authors')
            .split(',')
            .map((s) => s.trim()),
          description: getStr('description') || null,
          publisher: getStr('publisher') || null,
          published_date: getStr('published_date') || null,
          cover_url: getStr('cover_url') || null,
          categories: getStr('categories')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      }),
    )
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8">
      <Link
        href={`/books/${params.id}`}
        className="mb-4 inline-flex items-center text-sm text-gray-500 hover:text-blue-600"
      >
        ← Kembali
      </Link>

      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Edit Buku</h1>
      </header>

      <form action={updateBook} className="space-y-5" method="POST">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Judul *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            defaultValue={book.title}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="authors" className="block text-sm font-medium text-gray-700">
            Penulis (pisahkan koma) *
          </label>
          <input
            id="authors"
            name="authors"
            type="text"
            required
            defaultValue={book.authors.join(', ')}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Deskripsi
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            defaultValue={book.description || ''}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="publisher" className="block text-sm font-medium text-gray-700">
              Penerbit
            </label>
            <input
              id="publisher"
              name="publisher"
              type="text"
              defaultValue={book.publisher || ''}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="published_date" className="block text-sm font-medium text-gray-700">
              Tanggal Terbit
            </label>
            <input
              id="published_date"
              name="published_date"
              type="text"
              defaultValue={book.published_date || ''}
              placeholder="2024-01-15 atau 2024"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cover_url" className="block text-sm font-medium text-gray-700">
            URL Cover
          </label>
          <input
            id="cover_url"
            name="cover_url"
            type="url"
            defaultValue={book.cover_url || ''}
            placeholder="https://example.com/cover.jpg"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="categories" className="block text-sm font-medium text-gray-700">
            Kategori (pisahkan koma)
          </label>
          <input
            id="categories"
            name="categories"
            type="text"
            defaultValue={book.categories.join(', ')}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="pt-4 border-t border-gray-200 flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            Simpan Perubahan
          </button>
          <Link
            href={`/books/${params.id}`}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition"
          >
            Batal
          </Link>
        </div>
      </form>
    </section>
  )
}
