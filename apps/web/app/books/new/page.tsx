import PageHeader from '../../../src/components/page-header'
import { getUserClaims } from '../../../src/lib/supabase'
import BookSearch from './book-search'

export default async function AddBookPage() {
  const session = await getUserClaims()
  if (!session) return null

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8">
      <PageHeader title="Tambah Buku Baru" subtitle="Cari buku via Google Books / Open Library" />
      <BookSearch claims={session} />
    </section>
  )
}
