import { getUserClaims } from '../../../src/lib/supabase'
import BookSearch from './book-search'

export default async function AddBookPage() {
  const session = await getUserClaims()
  if (!session) return null

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tambah Buku Baru</h1>
        <p className="mt-1 text-gray-500">Cari buku via Google Books / Open Library</p>
      </header>
      <BookSearch claims={session} />
    </section>
  )
}
