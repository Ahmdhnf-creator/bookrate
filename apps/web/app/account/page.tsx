import BookCard from '../../src/components/book-card'
import ProfileEmpty from '../../src/components/profile-empty'
import ProfileFooter from '../../src/components/profile-footer'
import ProfileHeader from '../../src/components/profile-header'
import ProfileSection from '../../src/components/profile-section'
import ProfileTabs from '../../src/components/profile-tabs'
import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

type ReviewLite = {
  id: string
  book_id: string
  rating: number
  title: string | null
  content: string | null
  created_at: Date
}

type CommentLite = {
  id: string
  content: string
  created_at: Date
  review_id: string
  book_id: string | null
  bookTitle: string | null
}

const date = (d: Date) => new Date(d).toISOString().slice(0, 10)

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { section: sectionParam } = await searchParams
  const section = sectionParam ?? 'dibaca'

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
    const comments = await tx
      .$queryRawUnsafe<CommentLite[]>(
        `select c.id, c.content, c.created_at, c.review_id, r.book_id, b.title as book_title
         from public.comments c
         join public.reviews r on r.id = c.review_id
         left join public.books b on b.id = r.book_id
         where c.user_id = $1
         order by c.created_at desc
         limit 30`,
        session.sub,
      )
      .catch(() => [] as CommentLite[])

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
      created_at: r.created_at,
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
          displayName: profile?.display_name ?? profile?.username ?? 'My Akun',
          username: profile?.username ?? '',
          bio: profile?.bio ?? null,
          avatarUrl: profile?.avatar_url ?? null,
          badge: 'My Profile',
        }}
        stats={{
          booksRead: read.length,
          followers,
          following,
          statsHref: {
            booksRead: '/account?section=dibaca',
            followers: '/account/followers',
            following: '/account/following',
          },
        }}
        action={
          <a
            href="/account/edit"
            className="inline-flex items-center justify-center gap-2 rounded bg-home-turquoise px-5 py-2.5 text-sm font-medium text-home-on-turquoise-soft shadow-sm hover:bg-home-mint"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              edit
            </span>
            Edit Profile
          </a>
        }
      />

      <ProfileTabs base="/account" current={section} count={5} />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {section === 'dibaca' && (
          <ProfileSection
            title="Buku Dibaca"
            subtitle="Finished and currently reading titles from your library."
            countLabel={`${read.length} Books`}
            color="blue"
            tint="blue-soft"
            text="on-blue-soft"
          >
            {read.length === 0 ? (
              <ProfileEmpty
                icon="menu_book"
                title="You haven't read any books yet."
                desc="Start tracking books you are reading or have finished to build your personal library."
                href="/books"
                cta="Explore Catalog"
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
            subtitle="Titles saved to your Want to Read wishlist."
            countLabel={`${wantToRead.length} Saved`}
            color="coral"
            tint="coral-soft"
            text="on-coral-soft"
          >
            {wantToRead.length === 0 ? (
              <ProfileEmpty
                icon="bookmark_add"
                title="Your reading wishlist is empty."
                desc="Save books you want to read next so you never lose a recommendation."
                href="/books"
                cta="Discover Books"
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
            subtitle="Your latest active book reviews (up to 30)."
            countLabel={`${reviews.length} Reviews`}
            color="yellow"
            tint="yellow-soft"
            text="on-yellow-soft"
          >
            {reviews.length === 0 ? (
              <ProfileEmpty
                icon="rate_review"
                title="You haven't written any reviews yet."
                desc="Share what resonated with you on any book page to help fellow readers discover their next favorite."
                href="/books"
                cta="Find a Book to Review"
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

        {section === 'favorit' && (
          <ProfileSection
            title="Favorit"
            subtitle="All-time favorite books hearted in your collection."
            countLabel={`${favorites.length} Favorites`}
            color="pink"
            tint="pink-soft"
            text="on-pink-soft"
          >
            {favorites.length === 0 ? (
              <ProfileEmpty
                icon="favorite"
                title="You haven't added any favorite books yet."
                desc="Tap the heart on any book detail page to keep your most cherished reads close."
                href="/books"
                cta="Browse Books"
                color="pink"
                tint="pink-soft"
                text="on-pink-soft"
              />
            ) : (
              grid(favorites.map((f) => ({ id: f.book_id, book_id: f.book_id })))
            )}
          </ProfileSection>
        )}

        {section === 'komentar' && (
          <ProfileSection
            title="Komentar"
            subtitle="Recent comments you've posted in book discussions (up to 30)."
            countLabel={`${comments.length} Comments`}
            color="turquoise"
            tint="turquoise-soft"
            text="on-turquoise-soft"
          >
            {comments.length === 0 ? (
              <ProfileEmpty
                icon="chat_bubble"
                title="You haven't posted any comments yet."
                desc="Join a conversation under any reader's review to share your thoughts."
                href="/books"
                cta="Explore Discussions"
                color="turquoise"
                tint="turquoise-soft"
                text="on-turquoise-soft"
              />
            ) : (
              <div className="space-y-4">
                {comments.map((c) => (
                  <a
                    key={c.id}
                    href={c.book_id ? `/books/${c.book_id}` : `/books/${c.review_id}`}
                    className="block rounded-md border border-home-outline bg-white p-5 hover:border-home-turquoise"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-home-turquoise-soft px-3 py-0.5 text-xs font-medium text-home-on-turquoise-soft">
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          menu_book
                        </span>
                        {c.bookTitle ?? 'Ulasan'}
                      </span>
                      <span className="text-xs text-home-secondary-text tabular-nums">
                        {date(c.created_at)}
                      </span>
                    </div>
                    <p className="text-base text-home-dark-text">{c.content}</p>
                  </a>
                ))}
              </div>
            )}
          </ProfileSection>
        )}
      </div>

      <ProfileFooter />
    </main>
  )
}
