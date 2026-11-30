import BookCard from '../../../src/components/book-card'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import { followForm } from './follow-form'

type ReviewLite = {
  id: string
  book_id: string
  rating: number
  title: string | null
  content: string | null
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>
  searchParams: Promise<{ section?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { username } = await params
  const { section } = await searchParams // null = semua section sejajar; set = hanya itu memenuhi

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
    const reviewsRaw = await tx.reviews
      .findMany({
        where: { user_id: id, deleted_at: null },
        orderBy: { created_at: 'desc' },
        take: 30,
      })
      .catch(() => [])
    const lib = await tx.library_entries
      .findMany({
        where: { user_id: id, visibility: 'PUBLIC' },
        orderBy: { updated_at: 'desc' },
        take: 60,
      })
      .catch(() => [])
    const read = lib.filter((l) => l.status === 'FINISHED' || l.status === 'READING')
    const wantToRead = lib.filter((l) => l.status === 'WANT_TO_READ')
    const books = new Map(
      (
        await Promise.all(
          lib.map((l) => tx.books.findUnique({ where: { id: l.book_id } }).catch(() => null)),
        )
      )
        .filter((b): b is NonNullable<typeof b> => b != null)
        .map((b) => [b.id, b]),
    )
    const reviews: ReviewLite[] = reviewsRaw.map((r) => ({
      id: r.id,
      book_id: r.book_id,
      rating: Number(r.rating),
      title: r.title,
      content: r.content,
    }))
    return { profile, followers, following, iFollow, reviews, read, wantToRead, books }
  }).catch(() => null)

  if (!data)
    return (
      <section className="mx-auto max-w-[935px] px-4 py-8">
        <p className="text-gray-500">Pengguna tidak ditemukan.</p>
      </section>
    )
  const { profile, followers, following, iFollow, reviews, read, wantToRead, books } = data
  const isMe = profile.id === session.sub

  const renderGrid = (items: { id: string; book_id: string }[]) => (
    <div className="grid grid-cols-3 gap-1 sm:gap-3">
      {items.map((l) => {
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
  )

  return (
    <section className="mx-auto w-full max-w-[935px] px-4 py-8">
      {/* header */}
      <header className="flex items-start gap-8 pb-8">
        {profile.avatar_url ? (
          // biome-ignore lint/performance/noImgElement: arbitrary avatar host
          <img
            src={profile.avatar_url}
            alt={profile.username}
            className="h-24 w-24 rounded-full object-cover sm:h-36 sm:w-36"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-gray-200 sm:h-36 sm:w-36" aria-hidden="true" />
        )}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-xl font-normal text-gray-900">{profile.username}</h1>
            {isMe ? (
              <a
                href="/account/edit"
                className="rounded-2xl bg-gray-100 px-4 py-1.5 text-sm font-medium hover:bg-gray-200"
              >
                Edit profil
              </a>
            ) : (
              <form action={followForm}>
                <input type="hidden" name="id" value={profile.id} />
                <button
                  type="submit"
                  className="rounded-2xl bg-accent px-4 py-1.5 text-sm font-medium text-white"
                >
                  {iFollow ? 'Unfollow' : 'Follow'}
                </button>
              </form>
            )}
          </div>
          <ul className="flex gap-8 text-sm">
            <li>
              <b>{read.length}</b> dibaca
            </li>
            <li>
              <a href={`/users/${profile.username}/followers`} className="hover:underline">
                <b>{followers}</b> pengikut
              </a>
            </li>
            <li>
              <a href={`/users/${profile.username}/following`} className="hover:underline">
                <b>{following}</b> diikuti
              </a>
            </li>
          </ul>
          <div>
            <p className="font-semibold text-gray-900">
              {profile.display_name ?? profile.username}
            </p>
            {profile.bio && <p className="text-sm text-gray-600">{profile.bio}</p>}
          </div>
        </div>
      </header>

      {/* nav kategori */}
      <nav className="flex flex-wrap justify-center gap-4 border-t py-3 text-sm">
        <a
          href={`/users/${profile.username}`}
          className={!section ? 'font-semibold text-gray-900' : 'text-gray-400'}
        >
          Semua
        </a>
        <a
          href={`/users/${profile.username}?section=dibaca`}
          className={section === 'dibaca' ? 'font-semibold text-gray-900' : 'text-gray-400'}
        >
          Buku Dibaca
        </a>
        <a
          href={`/users/${profile.username}?section=booklist`}
          className={section === 'booklist' ? 'font-semibold text-gray-900' : 'text-gray-400'}
        >
          Book List
        </a>
        <a
          href={`/users/${profile.username}?section=ulasan`}
          className={section === 'ulasan' ? 'font-semibold text-gray-900' : 'text-gray-400'}
        >
          Ulasan
        </a>
      </nav>

      {/* semua kategori sejajar berdampingan; klik header -> hanya kategori itu memenuhi */}
      {(!section || section === 'ulasan') && (
        <section className="mt-6">
          <a
            href={`/users/${profile.username}?section=ulasan`}
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Ulasan <span className="text-sm text-gray-400">({reviews.length})</span>
          </a>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {reviews.map((r) => (
              <a
                key={r.id}
                href={`/books/${r.book_id}`}
                className="rounded-2xl bg-white p-3 shadow-sm hover:bg-gray-50"
              >
                <span className="text-amber-500">★ {r.rating.toFixed(1)}</span> {r.title ?? ''}
                <p className="text-sm text-gray-600 line-clamp-2">{r.content ?? ''}</p>
              </a>
            ))}
            {reviews.length === 0 && <p className="text-gray-500 py-4">Belum ada ulasan.</p>}
          </div>
        </section>
      )}

      {(!section || section === 'dibaca') && (
        <section className="mt-6">
          <a
            href={`/users/${profile.username}?section=dibaca`}
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Buku Dibaca <span className="text-sm text-gray-400">({read.length})</span>
          </a>
          {read.length === 0 ? (
            <p className="text-gray-500 py-4">Kosong / tidak publik.</p>
          ) : (
            renderGrid(read)
          )}
        </section>
      )}

      {(!section || section === 'booklist') && (
        <section className="mt-6">
          <a
            href={`/users/${profile.username}?section=booklist`}
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Book List <span className="text-sm text-gray-400">({wantToRead.length})</span>
          </a>
          {wantToRead.length === 0 ? (
            <p className="text-gray-500 py-4">Kosong / tidak publik.</p>
          ) : (
            renderGrid(wantToRead)
          )}
        </section>
      )}
    </section>
  )
}
