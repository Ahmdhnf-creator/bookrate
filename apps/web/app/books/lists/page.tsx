import BookCard from '../../../src/components/book-card'
import EmptyState from '../../../src/components/empty-state'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function BookListsPage() {
  const session = await getUserClaims()
  if (!session) return null

  // Book Lists kurasi: grouping public.book_tags per tag_name + buku.
  const lists = await withUserContext(session, async (tx) => {
    const tags = await tx.book_tags.findMany({ orderBy: { tag_name: 'asc' } })
    const byTag = new Map<string, string[]>()
    for (const t of tags) {
      const arr = byTag.get(t.tag_name) ?? []
      arr.push(t.book_id)
      byTag.set(t.tag_name, arr)
    }
    const result = []
    for (const [name, ids] of byTag) {
      const fetched = await Promise.all(
        ids.slice(0, 5).map((id) => tx.books.findUnique({ where: { id } }).catch(() => null)),
      )
      result.push({
        name,
        books: fetched.filter((b): b is NonNullable<typeof b> => b != null),
        count: ids.length,
      })
    }
    return result
  }).catch(() => [])

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Book Lists</h1>
        <p className="mt-1 text-gray-500">Koleksi kurasi dari tag kamu</p>
      </header>
      {lists.length === 0 ? (
        <EmptyState message="Belum ada Book Lists." hint="Tag buku kamu." />
      ) : (
        lists.map((l) => (
          <div key={l.name} className="mb-8">
            <div className="mb-3 flex items-baseline gap-2">
              <h2 className="text-xl font-bold text-gray-900">{l.name}</h2>
              <span className="text-sm text-gray-400">{l.count} buku</span>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {l.books.map((b) => (
                <BookCard
                  key={b.id}
                  book={{
                    id: b.id,
                    title: b.title,
                    authors: b.authors,
                    cover_url: b.cover_url,
                    href: `/books/${b.id}`,
                  }}
                />
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  )
}
