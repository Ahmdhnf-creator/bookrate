import BookCard from '../../src/components/book-card'
import EmptyState from '../../src/components/empty-state'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

export default async function AccountPage() {
  const session = await getUserClaims()
  if (!session) return null

  const data = await withUserContext(session, async (tx) => {
    const profile = await tx.profiles.findUnique({ where: { id: session.sub } }).catch(() => null)

    // pengikut / diikuti (follows)
    const followers = await tx.follows.count({ where: { following_id: session.sub } })
    const following = await tx.follows.count({ where: { follower_id: session.sub } })

    // library
    const library = await tx.library_entries.findMany({
      where: { user_id: session.sub },
      orderBy: { updated_at: 'desc' },
    })

    // my ratings (per book) + reviews
    const myReviews = await tx.reviews.findMany({
      where: { user_id: session.sub, deleted_at: null },
      orderBy: { created_at: 'desc' },
    })
    const ratingByBook = new Map<string, number>()
    for (const r of myReviews) ratingByBook.set(r.book_id, Number(r.rating))

    // favorites
    let favorites: { book_id: string }[] = []
    try {
      favorites = await tx.book_favorites.findMany({ where: { user_id: session.sub } })
    } catch {
      favorites = []
    }

    // comments (on reviews, b)
    const myComments = await tx.comments
      .findMany({ where: { user_id: session.sub }, orderBy: { created_at: 'desc' }, take: 50 })
      .catch(() => [])

    const ids = new Set<string>([
      ...library.map((l) => l.book_id),
      ...myReviews.map((r) => r.book_id),
      ...favorites.map((f) => f.book_id),
    ])
    const books = new Map(
      (
        await Promise.all(
          [...ids].map((id) => tx.books.findUnique({ where: { id } }).catch(() => null)),
        )
      )
        .filter((b): b is NonNullable<typeof b> => b != null)
        .map((b) => [b.id, b]),
    )
    return {
      profile,
      followers,
      following,
      library,
      myReviews,
      ratingByBook,
      favorites,
      myComments,
      books,
    }
  }).catch(() => ({
    profile: null,
    followers: 0,
    following: 0,
    library: [],
    myReviews: [],
    ratingByBook: new Map<string, number>(),
    favorites: [],
    myComments: [],
    books: new Map(),
  }))

  const bookCard = (id: string, key?: string) => {
    const b = data.books.get(id)
    if (!b) return null
    const rating = data.ratingByBook.get(id)
    return (
      <div key={key ?? id} className="relative">
        <BookCard
          book={{
            id: b.id,
            title: b.title,
            authors: b.authors,
            cover_url: b.cover_url,
            href: `/books/${b.id}`,
          }}
        />
        {rating != null && (
          <span className="absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white">
            ★ {rating.toFixed(1)}
          </span>
        )}
      </div>
    )
  }

  const read = data.library.filter((l) => l.status === 'FINISHED' || l.status === 'READING')
  const wantToRead = data.library.filter((l) => l.status === 'WANT_TO_READ')

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      {/* Header Instagram-style */}
      <header className="mb-8 flex flex-wrap items-center gap-6">
        {data.profile?.avatar_url ? (
          // biome-ignore lint/performance/noImgElement: arbitrary avatar host
          <img
            src={data.profile.avatar_url}
            alt={data.profile.display_name ?? data.profile.username}
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-gray-200" aria-hidden="true" />
        )}
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {data.profile?.username ?? 'My Akun'}
            </h1>
            <a href="/account/edit" className="rounded-2xl  px-3 py-1.5 text-sm hover:bg-gray-50">
              Edit profil
            </a>
          </div>
          {data.profile?.display_name && (
            <p className="text-sm text-gray-600">{data.profile.display_name}</p>
          )}
          <div className="mt-2 flex gap-5 text-sm">
            <a href="/account/followers" className="hover:underline">
              <b>{data.followers}</b> <span className="text-gray-500">pengikut</span>
            </a>
            <a href="/account/following" className="hover:underline">
              <b>{data.following}</b> <span className="text-gray-500">diikuti</span>
            </a>
          </div>
          {data.profile?.bio && <p className="mt-2 text-sm text-gray-600">{data.profile.bio}</p>}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* kiri: Book List (disamping) */}
        <aside className="lg:col-span-1">
          <Section title="Book List" count={wantToRead.length}>
            {wantToRead.map((l) => bookCard(l.book_id))}
          </Section>
          <Section title="Favorit" count={data.favorites.length}>
            {data.favorites.map((f) => bookCard(f.book_id))}
          </Section>
        </aside>

        {/* kanan: buku pernah dibaca + rating per buku (bawah) + komentar */}
        <div className="lg:col-span-2 space-y-8">
          <Section title="Buku Pernah Dibaca" count={read.length}>
            {read.map((l) => bookCard(l.book_id))}
            {read.length === 0 && <EmptyState message="Belum ada buku dibaca." />}
          </Section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Rating & Ulasan Kamu{' '}
              <span className="text-sm text-gray-400">({data.myReviews.length})</span>
            </h2>
            {data.myReviews.length === 0 ? (
              <EmptyState message="Belum ada rating/ulasan." hint="Rating fitur utama!" />
            ) : (
              <div className="space-y-2">
                {data.myReviews.map((r) => (
                  <a
                    key={r.id}
                    href={`/books/${r.book_id}`}
                    className="block rounded-2xl  shadow-sm bg-white p-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm">★ {Number(r.rating).toFixed(1)}</span>
                      <span className="text-xs text-gray-400">
                        {new Date(r.created_at).toISOString().slice(0, 10)}
                      </span>
                    </div>
                    {r.title && <p className="font-medium text-gray-900">{r.title}</p>}
                    {r.content && <p className="text-sm text-gray-600 line-clamp-2">{r.content}</p>}
                  </a>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Komentar Kamu <span className="text-sm text-gray-400">(pada ulasan)</span>
            </h2>
            {data.myComments.length === 0 ? (
              <EmptyState
                message="Belum ada komentar."
                hint="Komentar pada ulasan di halaman buku."
              />
            ) : (
              <div className="space-y-2">
                {data.myComments.map((c) => (
                  <p
                    key={c.id}
                    className="rounded-2xl  shadow-sm bg-white p-3 text-sm text-gray-700"
                  >
                    {c.content}
                  </p>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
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
    <section className="mb-6">
      <h2 className="mb-3 text-lg font-bold text-gray-900">
        {title} <span className="text-sm text-gray-400">({count})</span>
      </h2>
      {arr.length === 0 ? (
        <EmptyState message={`Belum ada ${title.toLowerCase()}.`} />
      ) : (
        <div className="grid grid-cols-2 gap-3">{children}</div>
      )}
    </section>
  )
}
