import Link from 'next/link'
import EmptyState from '../../../src/components/empty-state'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function CategoriesPage() {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const categories = await withUserContext(claims, async (tx) =>
    tx.book_categories.findMany({ orderBy: { name: 'asc' } }),
  )

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Kategori Buku</h1>
          <p className="mt-1 text-gray-500">{categories.length} kategori</p>
        </div>
        <Link
          href="/books/categories/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
        >
          + Tambah
        </Link>
      </header>

      <div className="space-y-2">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/books/categories/${category.id}`}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 hover:bg-gray-50 transition"
          >
            <div>
              <span className="font-medium text-gray-900">{category.name}</span>
              <span className="ml-2 text-sm text-gray-400">{category.slug}</span>
            </div>
          </Link>
        ))}
        {categories.length === 0 && (
          <div className="text-center py-8">
            <EmptyState message="Belum ada kategori buku." />
            <Link
              href="/books/categories/new"
              className="mt-3 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Tambah kategori pertama →
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
