import BookCard from '../../src/components/book-card'
import EmptyState from '../../src/components/empty-state'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

export default async function AccountPage() {
  const session = await getUserClaims()
  if (!session) return null

  const data = await withUserContext(session, async (tx) => {
    // riwayat dibaca + book list
    const library = await tx.library_entries.findMany({
      where: { user_id: session.sub },
      orderBy: { updated_at: 'desc' },
    })
    // rating & ulasan kamu (fitur utama)
    const myReviews = await tx.reviews.findMany({
      where: { user_id: session.sub, deleted_at: null },
      orderBy: { created_at: 'desc' },
      take: 50,
    })
    const profile = await tx.profiles.findUnique({ where: { id: session.sub } }).catch(() => null)
    let favorites: { book_id: string }[] = []
    try {
      favorites = await tx.book_favorites.findMany({ where: { user_id: session.sub } })
    } catch {
      favorites = []
    }

    const bookIds = new Set<string>([
      ...library.map((l) => l.book_id),
      ...myReviews.map((r) => r.book_id),
      ...favorites.map((f) => f.book_id),
    ])
    const books = new Map(
      (
        await Promise.all(
          [...bookIds].map((id) => tx.books.findUnique({ where: { id } }).catch(() => null)),
        )
      )
        .filter((b): b is NonNullable<typeof b> => b != null)
        .map((b) => [b.id, b]),
    )
    return { library, myReviews, favorites, books, profile }
  }).catch(() => ({ library: [], myReviews: [], favorites: [], books: new Map(), profile: null }))

  const card = (id: string) => {
    const b = data.books.get(id)
    return b ? (
      <BookCard
        key={id}
        book={{
          id: b.id,
          title: b.title,
          authors: b.authors,
          cover_url: b.cover_url,
          href: `/books/${b.id}`,
        }}
      />
    ) : null
  }
  const readHistory = data.library.filter((l) => l.status === 'FINISHED' || l.status === 'READING')
  const wantToRead = data.library.filter((l) => l.status === 'WANT_TO_READ')

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {data.profile?.avatar_url ? (
            // biome-ignore lint/performance/noImgElement: avatar_url arbitrary host
            <img
              src={data.profile?.avatar_url}
              alt={data.profile?.display_name ?? data.profile?.username ?? 'avatar'}
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <div className="h-14 w-14 rounded-full bg-gray-200" aria-hidden="true" />
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {data.profile?.display_name ?? data.profile?.username ?? 'My Akun'}
            </h1>
            {data.profile?.username && (
              <p className="text-sm text-gray-500">@{data.profile.username}</p>
            )}
          </div>
        </div>
        <a
          href="/account/edit"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
        >
          Edit profil
        </a>
      </div>

      {/* Riwayat dibaca */}
      <Section title="Riwayat Dibaca" count={readHistory.length}>
        {readHistory.map((l) => card(l.book_id))}
      </Section>
      {/* Favorit */}
      <Section title="Favorit" count={data.favorites.length}>
        {data.favorites.map((f) => card(f.book_id))}
      </Section>
      {/* Book List (simpan untuk dibaca) */}
      <Section title="Book List" count={wantToRead.length}>
        {wantToRead.map((l) => card(l.book_id))}
      </Section>

      {/* Rating & Ulasan kamu */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold text-gray-900">
          Rating & Ulasan Kamu{' '}
          <span className="text-sm text-gray-400">({data.myReviews.length})</span>
        </h2>
        {data.myReviews.length === 0 ? (
          <EmptyState message="Belum ada rating/ulasan." hint="Fitur utama!" />
        ) : (
          <div className="space-y-2">
            {data.myReviews.map((r) => (
              <a
                key={r.id}
                href={`/books/${r.book_id}`}
                className="block rounded-lg border border-gray-200 bg-white p-3 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm">★ {Number(r.rating).toFixed(1)}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </div>
                {r.title && <p className="font-medium text-gray-900">{r.title}</p>}
                {r.content && <p className="text-sm text-gray-600 line-clamp-2">{r.content}</p>}
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Lainnya */}
      <nav className="flex flex-wrap gap-2 border-t border-gray-200 pt-6 text-sm">
        <a
          href="/books/library"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          My Library
        </a>
        <a
          href="/books/lists"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Book Lists
        </a>
        <a
          href="/books/quotes"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Kutipan
        </a>
        <a
          href="/books/goals"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Goal
        </a>
        <a
          href="/books/categories"
          className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50"
        >
          Kategori
        </a>
      </nav>
    </section>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: React.ReactNode
}) {
  const arr = Array.isArray(children) ? children.filter(Boolean) : children ? [children] : []
  return (
    <section className="mb-8">
      <h2 className="mb-4 text-xl font-bold text-gray-900">
        {title} <span className="text-sm text-gray-400">({count})</span>
      </h2>
      {arr.length === 0 ? (
        <EmptyState message={`Belum ada ${title.toLowerCase()}.`} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{children}</div>
      )}
    </section>
  )
}
