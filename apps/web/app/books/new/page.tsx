import { getUserClaims } from '../../../src/lib/supabase'
import BookSearch from './book-search'

export default async function AddBookPage() {
  const session = await getUserClaims()

  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-4">
        <section className="flex w-full max-w-md flex-col items-center justify-center p-6">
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

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <section className="flex w-full max-w-md flex-col items-center justify-center gap-6 p-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">BookRate</h1>
          <p className="mt-2 text-xl text-gray-600">Tambah Buku Baru</p>
        </div>
        <BookSearch claims={session} />
        <a
          href="/books"
          className="inline-flex items-center text-sm text-gray-600 hover:text-blue-600"
        >
          Kembali ke daftar
        </a>
      </section>
    </main>
  )
}
