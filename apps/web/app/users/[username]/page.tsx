import BookCard from '../../../src/components/book-card'
import ProfileEmpty from '../../../src/components/profile-empty'
import ProfileFooter from '../../../src/components/profile-footer'
import ProfileHeader from '../../../src/components/profile-header'
import ProfileSection from '../../../src/components/profile-section'
import ProfileTabs from '../../../src/components/profile-tabs'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import { followForm } from './follow-form'

type ReviewLite = {
  id: string
  book_id: string
  rating: number
  title: string | null
  content: string | null
  created_at: Date
}

const date = (d: Date) => new Date(d).toISOString().slice(0, 10)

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
  const { section: sectionParam } = await searchParams
  const section = sectionParam ?? 'dibaca'

  const data = await withUserContext(session, async (tx) => {
    const profile = await tx.profiles.findFirst({ where: { username } }).catch(() => null)
    if (!profile) return null
    const id = profile.id
    const followers = await tx.follows.count({ where: { following_id: id } })
    const following = await tx.follows.count({ where: { follower_id: id } })
    const iFollow =
      (await tx.follows
        .findUnique({
          where: {
            follower_id_following_id: { follower_id: session.sub, following_id: id },
          },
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
      created_at: r.created_at,
    }))
    return { profile, followers, following, iFollow, reviews, read, wantToRead, books }
  }).catch(() => null)

  if (!data)
    return (
      <main className="min-h-screen bg-home-cream px-4 py-16 text-center text-home-secondary-text">
        Pengguna tidak ditemukan.
      </main>
    )

  const { profile, followers, following, iFollow, reviews, read, wantToRead, books } = data
  const isMe = profile.id === session.sub
  const base = `/users/${profile.username}`

  const grid = (items: { id: string; book_id: string }[]) => (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 sm:gap-6">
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
    <main className="min-h-screen bg-home-cream font-home-body text-home-dark-text">
      <ProfileHeader
        identity={{
          displayName: profile.display_name ?? profile.username,
          username: profile.username,
          bio: profile.bio ?? null,
          avatarUrl: profile.avatar_url ?? null,
          badge: isMe ? 'My Profile' : undefined,
        }}
        stats={{
          booksRead: read.length,
          followers,
          following,
          statsHref: {
            booksRead: `${base}?section=dibaca`,
            followers: `${base}/followers`,
            following: `${base}/following`,
          },
        }}
        action={
          isMe ? (
            <a
              href="/account/edit"
              className="inline-flex items-center justify-center gap-2 rounded bg-home-turquoise px-5 py-2.5 text-sm font-medium text-home-on-turquoise-soft shadow-sm hover:bg-home-mint"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                edit
              </span>
              Edit Profile
            </a>
          ) : (
            <form action={followForm}>
              <input type="hidden" name="id" value={profile.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded bg-home-purple px-5 py-2.5 text-sm font-medium text-white hover:bg-home-primary-container"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  {iFollow ? 'person_remove' : 'person_add'}
                </span>
                {iFollow ? 'Unfollow' : 'Follow'}
              </button>
            </form>
          )
        }
      />

      <ProfileTabs base={base} current={section} count={3} />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {section === 'dibaca' && (
          <ProfileSection
            title="Buku Dibaca"
            subtitle="Finished and currently reading titles from this reader's public library."
            countLabel={`${read.length} Books`}
            color="blue"
            tint="blue-soft"
            text="on-blue-soft"
          >
            {read.length === 0 ? (
              <ProfileEmpty
                icon="menu_book"
                title="Belum ada buku publik."
                desc="Pembaca ini belum membagikan buku yang dibacanya."
                href="/books"
                cta="Jelajahi Buku"
                color="blue"
                tint="blue-soft"
                text="on-secondary"
              />
            ) : (
              grid(read)
            )}
          </ProfileSection>
        )}

        {section === 'booklist' && (
          <ProfileSection
            title="Book List"
            subtitle="Public Want to Read titles from this reader."
            countLabel={`${wantToRead.length} Saved`}
            color="coral"
            tint="coral-soft"
            text="on-coral-soft"
          >
            {wantToRead.length === 0 ? (
              <ProfileEmpty
                icon="bookmark_add"
                title="Book list masih kosong."
                desc="Pembaca ini belum membagikan daftar bacaannya."
                href="/books"
                cta="Cari Buku"
                color="coral"
                tint="coral-soft"
                text="on-coral-soft"
              />
            ) : (
              grid(wantToRead)
            )}
          </ProfileSection>
        )}

        {section === 'ulasan' && (
          <ProfileSection
            title="Ulasan"
            subtitle="Latest active reviews from this reader (up to 30)."
            countLabel={`${reviews.length} Reviews`}
            color="yellow"
            tint="yellow-soft"
            text="on-yellow-soft"
          >
            {reviews.length === 0 ? (
              <ProfileEmpty
                icon="rate_review"
                title="Belum ada ulasan."
                desc="Pembaca ini belum membagikan ulasannya."
                href="/books"
                cta="Temukan Buku"
                color="yellow"
                tint="yellow-soft"
                text="on-accent"
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {reviews.map((r) => {
                  const b = books.get(r.book_id)
                  return (
                    <a
                      key={r.id}
                      href={`/books/${r.book_id}`}
                      className="group flex items-start gap-4 rounded-md border border-home-outline bg-white p-5 hover:border-home-yellow"
                    >
                      {b?.cover_url ? (
                        // biome-ignore lint/performance/noImgElement: arbitrary cover host
                        <img
                          src={b.cover_url}
                          alt={b.title}
                          className="h-24 w-16 shrink-0 rounded-sm object-cover shadow-sm"
                        />
                      ) : (
                        <span
                          className="h-24 w-16 shrink-0 rounded-sm bg-home-surface-container"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1 gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-0.5 text-sm text-home-yellow">
                            <span className="material-symbols-outlined text-sm" aria-hidden="true">
                              star
                            </span>
                            {r.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-home-secondary-text">
                            {date(r.created_at)}
                          </span>
                        </div>
                        <h3 className="truncate text-base font-semibold text-home-dark-text group-hover:text-home-deep-sapphire">
                          {r.title ?? b?.title ?? 'Ulasan'}
                        </h3>
                        <p className="line-clamp-2 text-sm text-home-secondary-text">
                          {r.content ?? ''}
                        </p>
                      </div>
                    </a>
                  )
                })}
              </div>
            )}
          </ProfileSection>
        )}
      </div>

      <ProfileFooter />
    </main>
  )
}
