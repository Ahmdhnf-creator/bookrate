import { withUserContext } from '../src/lib/db'
import { getUserClaims } from '../src/lib/supabase'

export default async function HomePage() {
  const session = await getUserClaims()

  if (!session) return null // Layout sudah handle redirect

  const claims = session
  const tags = await withUserContext(claims, async (tx) =>
    tx.book_tags.findMany({ orderBy: { created_at: 'desc' }, take: 10 }),
  )

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Beranda</h1>
        <p className="mt-1 text-gray-500">Tag buku terbaru</p>
      </header>
      <div className="space-y-2">
        {tags.map((tag) => (
          <div
            key={tag.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3 hover:bg-gray-50 transition"
          >
            <div>
              <span className="font-medium text-gray-900">{tag.tag_name}</span>
              <span className="ml-2 text-sm text-gray-400">{tag.book_id}</span>
            </div>
            <time className="text-sm text-gray-400">{tag.created_at.toLocaleDateString()}</time>
          </div>
        ))}
        {tags.length === 0 && <p className="text-center text-gray-500 py-8">Belum ada tag buku.</p>}
      </div>
    </section>
  )
}
