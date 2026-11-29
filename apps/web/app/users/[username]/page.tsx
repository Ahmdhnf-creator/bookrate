import BookCard from '../../../src/components/book-card'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import { followForm } from './follow-form'

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { username } = await params

  const data = await withUserContext(session, async (tx) => {
    const profile = await tx.profiles.findFirst({ where: { username } }).catch(() => null)
    if (!profile) return null
    const id = profile.id
    const followers = await tx.follows.count({ where: { following_id: id } })
    const following = await tx.follows.count({ where: { follower_id: id } })
    const iFollow =
      (await tx.follows
        .findUnique({
          where: { follower_id_following_id: { follower_id: session.sub, following_id: id } },
        })
        .catch(() => null)) != null
    // reviews publik + rating
    const reviews = await tx.reviews
      .findMany({
        where: { user_id: id, deleted_at: null },
        orderBy: { created_at: 'desc' },
        take: 20,
      })
      .catch(() => [])
    // library PUBLIC only (RLS library_select_own_or_public)
    const library = await tx.library_entries
      .findMany({
        where: { user_id: id, visibility: 'PUBLIC' },
        orderBy: { updated_at: 'desc' },
        take: 40,
      })
      .catch(() => [])
    const books = new Map(
      (
        await Promise.all(
          library.map((l) => tx.books.findUnique({ where: { id: l.book_id } }).catch(() => null)),
        )
      )
        .filter((b): b is NonNullable<typeof b> => b != null)
        .map((b) => [b.id, b]),
    )
    const read = library.filter((l) => l.status === 'FINISHED' || l.status === 'READING') // buku pernah dibaca
    const wantToRead = library.filter((l) => l.status === 'WANT_TO_READ') // buku mau dibaca
    return { profile, followers, following, iFollow, reviews, read, wantToRead, books }
  }).catch(() => null)

  if (!data)
    return (
      <section className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-gray-500">Pengguna tidak ditemukan.</p>
      </section>
    )
  const { profile, followers, following, iFollow, reviews, read, wantToRead, books } = data
  const isMe = profile.id === session.sub

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="flex flex-wrap items-center gap-4">
        {profile.avatar_url ? (
          // biome-ignore lint/performance/noImgElement: arbitrary avatar host
          <img
            src={profile.avatar_url}
            alt={profile.username}
            className="h-20 w-20 rounded-full object-cover"
          />
        ) : (
          <div className="h-20 w-20 rounded-full bg-gray-200" aria-hidden="true" />
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">@{profile.username}</h1>
          {profile.display_name && <p className="text-gray-600">{profile.display_name}</p>}
          <div className="mt-2 flex gap-4 text-sm">
            <a href={`/users/${profile.username}/followers`} className="hover:underline">
              <b>{followers}</b> <span className="text-gray-500">pengikut</span>
            </a>
            <a href={`/users/${profile.username}/following`} className="hover:underline">
              <b>{following}</b> <span className="text-gray-500">diikuti</span>
            </a>
          </div>
        </div>
        {!isMe && (
          <form action={followForm}>
            <input type="hidden" name="id" value={profile.id} />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white"
            >
              {iFollow ? 'Unfollow' : 'Follow'}
            </button>
          </form>
        )}
      </header>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-bold text-gray-900">Buku Pernah Dibaca</h2>
          <div className="grid grid-cols-2 gap-3">
            {read.map((l) => {
              const b = books.get(l.book_id)
              return b ? (
                <BookCard
                  key={l.id}
                  book={{
                    id: b.id,
                    title: b.title,
                    authors: b.authors,
                    cover_url: b.cover_url,
                    href: `/books/${b.id}`,
                  }}
                />
              ) : null
            })}
          </div>
          {read.length === 0 && <p className="text-sm text-gray-500">Tidak ada yang publik.</p>}
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold text-gray-900">Buku Mau Dibaca</h2>
          <div className="grid grid-cols-2 gap-3">
            {wantToRead.map((l) => {
              const b = books.get(l.book_id)
              return b ? (
                <BookCard
                  key={l.id}
                  book={{
                    id: b.id,
                    title: b.title,
                    authors: b.authors,
                    cover_url: b.cover_url,
                    href: `/books/${b.id}`,
                  }}
                />
              ) : null
            })}
          </div>
          {wantToRead.length === 0 && (
            <p className="text-sm text-gray-500">Tidak ada yang publik.</p>
          )}
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold text-gray-900">Rating & Ulasan</h2>
          <div className="space-y-2">
            {reviews.map((r) => (
              <a
                key={r.id}
                href={`/books/${r.book_id}`}
                className="block rounded-2xl bg-white p-3 text-sm shadow-sm hover:bg-gray-50"
              >
                <span className="text-amber-500">★ {Number(r.rating).toFixed(1)}</span>{' '}
                {r.title ?? ''}
                <p className="text-gray-600 line-clamp-2">{r.content ?? ''}</p>
              </a>
            ))}
          </div>
          {reviews.length === 0 && <p className="text-sm text-gray-500">Belum ada.</p>}
        </section>
      </div>
    </section>
  )
}
