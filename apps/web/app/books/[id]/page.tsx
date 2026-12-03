import BookShowcase from '../../../src/components/book-showcase'
import EvaluationPanel from '../../../src/components/evaluation-panel'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import ReviewsSection, { type ReviewView } from './reviews-section'

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getUserClaims()
  if (!session) return null
  const { id } = await params
  const claims = session

  const data = await withUserContext(claims, async (tx) => {
    const book = await tx.books.findUnique({ where: { id } })
    const agg = await tx.reviews.aggregate({
      where: { book_id: id, deleted_at: null },
      _avg: { rating: true },
      _count: true,
    })
    const your = await tx.reviews.findFirst({
      where: { book_id: id, user_id: claims.sub, deleted_at: null },
    })
    const lib = await tx.library_entries.findUnique({
      where: { user_id_book_id: { user_id: claims.sub, book_id: id } },
    })
    const favorited =
      (await tx.book_favorites
        .findUnique({ where: { user_id_book_id: { user_id: claims.sub, book_id: id } } })
        .catch(() => null)) != null
    const reviewRows = await tx.reviews.findMany({
      where: { book_id: id, deleted_at: null },
      orderBy: { created_at: 'desc' },
      take: 50,
    })
    const reviewIds = reviewRows.map((r) => r.id)
    const followingRows = await tx.follows.findMany({
      where: {
        follower_id: claims.sub,
        following_id: { in: [...new Set(reviewRows.map((r) => r.user_id))] },
      },
      select: { following_id: true },
    })
    const followingIds = new Set(followingRows.map((f) => f.following_id))
    const likes = reviewIds.length
      ? await tx.likes.findMany({ where: { review_id: { in: reviewIds } } })
      : []
    const commentRows = reviewIds.length
      ? await tx.comments.findMany({
          where: { review_id: { in: reviewIds } },
          orderBy: { created_at: 'asc' },
        })
      : []
    const profiles = await Promise.all(
      [...new Set([...reviewRows.map((r) => r.user_id), ...commentRows.map((c) => c.user_id)])].map(
        (uid) => tx.profiles.findUnique({ where: { id: uid } }).catch(() => null),
      ),
    )
    const pmap = new Map(
      profiles.filter((p): p is NonNullable<typeof p> => p != null).map((p) => [p.id, p]),
    )
    const reviews: ReviewView[] = reviewRows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      rating: Number(r.rating),
      title: r.title,
      content: r.content,
      created_at: r.created_at.toISOString(),
      likesCount: likes.filter((l) => l.review_id === r.id).length,
      likedByMe: likes.some((l) => l.review_id === r.id && l.user_id === claims.sub),
      followingByMe: followingIds.has(r.user_id),
      comments: commentRows
        .filter((c) => c.review_id === r.id)
        .map((c) => ({
          id: c.id,
          user_id: c.user_id,
          content: c.content,
          created_at: c.created_at.toISOString(),
        })),
    }))
    return {
      book,
      avgRating: agg._avg.rating ? Number(agg._avg.rating) : null,
      ratingCount: agg._count,
      yourRating: your ? Number(your.rating) : null,
      yourStatus: lib?.status ?? null,
      progress: lib?.progress ?? 0,
      favorited,
      reviews,
      pmap,
    }
  })

  if (!data?.book) {
    return (
      <main className="min-h-screen bg-home-cream px-4 py-16 text-center text-home-secondary-text">
        Buku tidak ditemukan.{' '}
        <a href="/books" className="text-home-purple hover:underline">
          Kembali ke katalog
        </a>
      </main>
    )
  }

  const {
    book,
    avgRating,
    ratingCount,
    yourRating,
    yourStatus,
    progress,
    favorited,
    reviews,
    pmap,
  } = data

  return (
    <main className="min-h-screen bg-home-cream font-home-body text-home-dark-text">
      <BookShowcase
        book={{
          id: book.id,
          title: book.title,
          authors: book.authors,
          cover_url: book.cover_url,
          description: book.description,
          published_date: book.published_date,
          categories: book.categories ?? [],
        }}
        avgRating={avgRating}
        ratingCount={ratingCount}
        yourRating={yourRating}
        yourStatus={yourStatus}
        progress={progress}
        favorited={favorited}
      />

      <EvaluationPanel bookId={book.id} yourRating={yourRating} />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-home-display text-2xl font-semibold text-home-dark-text md:text-3xl">
            Reader Reviews
          </h2>
          <span className="text-sm text-home-secondary-text tabular-nums">
            {reviews.length} ulasan
          </span>
        </div>
        <ReviewsSection reviews={reviews} me={claims.sub} profiles={pmap} />
      </section>
    </main>
  )
}
