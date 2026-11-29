import BookCard from '../../src/components/book-card'
import {
  IconBookList,
  IconDibaca,
  IconFavorit,
  IconKomentar,
  IconUlasan,
} from '../../src/components/icons'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

type ReviewLite = {
  id: string
  book_id: string
  rating: number
  title: string | null
  content: string | null
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { section: sectionParam } = await searchParams
  const section = sectionParam ?? 'dibaca' // section-only; bukan semua

  const data = await withUserContext(session, async (tx) => {
    const profile = await tx.profiles.findUnique({ where: { id: session.sub } }).catch(() => null)
    const followers = await tx.follows.count({ where: { following_id: session.sub } })
    const following = await tx.follows.count({ where: { follower_id: session.sub } })
    const lib = await tx.library_entries
      .findMany({ where: { user_id: session.sub }, orderBy: { updated_at: 'desc' } })
      .catch(() => [])
    const read = lib.filter((l) => l.status === 'FINISHED' || l.status === 'READING')
    const wantToRead = lib.filter((l) => l.status === 'WANT_TO_READ')
    const reviewsRaw = await tx.reviews
      .findMany({
        where: { user_id: session.sub, deleted_at: null },
        orderBy: { created_at: 'desc' },
        take: 30,
      })
      .catch(() => [])
    let favorites: { book_id: string }[] = []
    try {
      favorites = await tx.book_favorites.findMany({ where: { user_id: session.sub } })
    } catch {
      favorites = []
    }
    const comments = await tx.comments
      .findMany({ where: { user_id: session.sub }, orderBy: { created_at: 'desc' }, take: 30 })
      .catch(() => [])

    const ids = new Set<string>([
      ...lib.map((l) => l.book_id),
      ...reviewsRaw.map((r) => r.book_id),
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
    const reviews: ReviewLite[] = reviewsRaw.map((r) => ({
      id: r.id,
      book_id: r.book_id,
      rating: Number(r.rating),
      title: r.title,
      content: r.content,
    }))
    return { profile, followers, following, read, wantToRead, reviews, favorites, comments, books }
  }).catch(() => ({
    profile: null,
    followers: 0,
    following: 0,
    read: [],
    wantToRead: [],
    reviews: [],
    favorites: [],
    comments: [],
    books: new Map(),
  }))

  const { profile, followers, following, read, wantToRead, reviews, favorites, comments, books } =
    data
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
        {profile?.avatar_url ? (
          // biome-ignore lint/performance/noImgElement: arbitrary avatar host
          <img
            src={profile.avatar_url}
            alt={profile.username ?? 'avatar'}
            className="h-24 w-24 rounded-full object-cover sm:h-36 sm:w-36"
          />
        ) : (
          <div className="h-24 w-24 rounded-full bg-gray-200 sm:h-36 sm:w-36" aria-hidden="true" />
        )}
        <div className="flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-xl font-normal text-gray-900">{profile?.username ?? 'My Akun'}</h1>
            <a
              href="/account/edit"
              className="rounded-2xl bg-gray-100 px-4 py-1.5 text-sm font-medium hover:bg-gray-200"
            >
              Edit profil
            </a>
          </div>
          <ul className="flex gap-8 text-sm">
            <li>
              <b>{read.length}</b> dibaca
            </li>
            <li>
              <a href="/account/followers" className="hover:underline">
                <b>{followers}</b> pengikut
              </a>
            </li>
            <li>
              <a href="/account/following" className="hover:underline">
                <b>{following}</b> diikuti
              </a>
            </li>
          </ul>
          <div>
            <p className="font-semibold text-gray-900">
              {profile?.display_name ?? profile?.username}
            </p>
            {profile?.bio && <p className="text-sm text-gray-600">{profile.bio}</p>}
          </div>
        </div>
      </header>

      {/* nav kategori ikon */}
      <nav className="flex flex-wrap justify-center gap-6 border-t py-4">
        <a
          href="/account?section=dibaca"
          aria-label="Buku Dibaca"
          title="Buku Dibaca"
          className={section === 'dibaca' ? 'text-gray-900' : 'text-gray-400'}
        >
          <IconDibaca className="h-6 w-6" />
        </a>
        <a
          href="/account?section=booklist"
          aria-label="Book List"
          title="Book List"
          className={section === 'booklist' ? 'text-gray-900' : 'text-gray-400'}
        >
          <IconBookList className="h-6 w-6" />
        </a>
        <a
          href="/account?section=ulasan"
          aria-label="Ulasan"
          title="Ulasan"
          className={section === 'ulasan' ? 'text-gray-900' : 'text-gray-400'}
        >
          <IconUlasan className="h-6 w-6" />
        </a>
        <a
          href="/account?section=favorit"
          aria-label="Favorit"
          title="Favorit"
          className={section === 'favorit' ? 'text-gray-900' : 'text-gray-400'}
        >
          <IconFavorit className="h-6 w-6" />
        </a>
        <a
          href="/account?section=komentar"
          aria-label="Komentar"
          title="Komentar"
          className={section === 'komentar' ? 'text-gray-900' : 'text-gray-400'}
        >
          <IconKomentar className="h-6 w-6" />
        </a>
      </nav>

      {/* semua kategori sejajar berdampingan; klik header -> hanya kategori itu memenuhi */}
      {(!section || section === 'ulasan') && (
        <section className="mt-6">
          <a
            href="/account?section=ulasan"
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
            href="/account?section=dibaca"
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Buku Dibaca <span className="text-sm text-gray-400">({read.length})</span>
          </a>
          {read.length === 0 ? <p className="text-gray-500 py-4">Kosong.</p> : renderGrid(read)}
        </section>
      )}

      {(!section || section === 'booklist') && (
        <section className="mt-6">
          <a
            href="/account?section=booklist"
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Book List <span className="text-sm text-gray-400">({wantToRead.length})</span>
          </a>
          {wantToRead.length === 0 ? (
            <p className="text-gray-500 py-4">Kosong.</p>
          ) : (
            renderGrid(wantToRead)
          )}
        </section>
      )}

      {(!section || section === 'favorit') && (
        <section className="mt-6">
          <a
            href="/account?section=favorit"
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Favorit <span className="text-sm text-gray-400">({favorites.length})</span>
          </a>
          {favorites.length === 0 ? (
            <p className="text-gray-500 py-4">Kosong.</p>
          ) : (
            renderGrid(favorites.map((f) => ({ id: f.book_id, book_id: f.book_id })))
          )}
        </section>
      )}

      {(!section || section === 'komentar') && (
        <section className="mt-6">
          <a
            href="/account?section=komentar"
            className="mb-3 block text-lg font-bold text-gray-900 hover:underline"
          >
            Komentar <span className="text-sm text-gray-400">({comments.length})</span>
          </a>
          <div className="space-y-2">
            {comments.map((c) => (
              <p key={c.id} className="rounded-2xl bg-white p-3 text-sm text-gray-700 shadow-sm">
                {c.content}
              </p>
            ))}
            {comments.length === 0 && <p className="text-gray-500 py-4">Belum ada komentar.</p>}
          </div>
        </section>
      )}
    </section>
  )
}
