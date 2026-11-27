import Image from 'next/image'
import Link from 'next/link'
import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'
import BookActions from './book-actions'
import ReviewsSection, { type ReviewView } from './reviews-section'

export default async function BookDetailPage({ params }: { params: { id: string } }) {
  const session = await getUserClaims()
  if (!session) return null

  const claims = session
  const { book, avgRating, ratingCount, yourRating, yourStatus, reviews } = await withUserContext(
    claims,
    async (tx) => {
      const book = await tx.books.findUnique({ where: { id: params.id } })
      const agg = await tx.reviews.aggregate({
        where: { book_id: params.id, deleted_at: null },
        _avg: { rating: true },
        _count: true,
      })
      const your = await tx.reviews.findFirst({
        where: { book_id: params.id, user_id: claims.sub, deleted_at: null },
      })
      const lib = await tx.library_entries.findUnique({
        where: { user_id_book_id: { user_id: claims.sub, book_id: params.id } },
      })
      return {
        book,
        avgRating: agg._avg.rating ? Number(agg._avg.rating) : null,
        ratingCount: agg._count,
        yourRating: your ? Number(your.rating) : null,
        yourStatus: lib?.status ?? null,
        reviews: await (async () => {
          const reviewRows = await tx.reviews.findMany({
            where: { book_id: params.id, deleted_at: null },
            orderBy: { created_at: 'desc' },
            take: 50,
          })
          const reviewIds = reviewRows.map((r) => r.id)
          const likes = reviewIds.length
            ? await tx.likes.findMany({ where: { review_id: { in: reviewIds } } })
            : []
          const commentRows = reviewIds.length
            ? await tx.comments.findMany({
                where: { review_id: { in: reviewIds } },
                orderBy: { created_at: 'asc' },
              })
            : []
          const reviews: ReviewView[] = reviewRows.map((r) => ({
            id: r.id,
            user_id: r.user_id,
            rating: Number(r.rating),
            title: r.title,
            content: r.content,
            created_at: r.created_at.toISOString(),
            likesCount: likes.filter((l) => l.review_id === r.id).length,
            likedByMe: likes.some((l) => l.review_id === r.id && l.user_id === claims.sub),
            comments: commentRows
              .filter((c) => c.review_id === r.id)
              .map((c) => ({
                id: c.id,
                user_id: c.user_id,
                content: c.content,
                created_at: c.created_at.toISOString(),
              })),
          }))
          return reviews
        })(),
      }
    },
  )

  if (!book) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Buku tidak ditemukan</h1>
        <p className="mt-2 text-gray-500">Buku dengan ID tersebut tidak ada di koleksi.</p>
        <Link
          href="/books"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Kembali ke daftar
        </Link>
      </section>
    )
  }

  async function deleteBook(formData: FormData) {
    const id = formData.get('id') as string
    await withUserContext(claims, async (tx) => tx.books.delete({ where: { id } }))
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8">
      <Link
        href="/books"
        className="mb-4 inline-flex items-center text-sm text-gray-500 hover:text-blue-600"
      >
        ← Kembali
      </Link>

      <article className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">{book.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <span>{book.authors.join(', ') || 'Penulis tidak diketahui'}</span>
            {book.published_date && <time>{book.published_date}</time>}
            {book.publisher && <span>{book.publisher}</span>}
          </div>
        </header>

        {/* Rating agregat + My Library */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          {avgRating !== null ? (
            <span>
              ★ {avgRating.toFixed(1)} <span className="text-gray-400">({ratingCount} ulasan)</span>
            </span>
          ) : (
            <span>Belum ada rating</span>
          )}
        </div>

        <BookActions bookId={book.id} yourRating={yourRating} yourStatus={yourStatus} />

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Ulasan</h2>
          <ReviewsSection reviews={reviews} me={claims.sub} />
        </section>

        <div className="flex gap-6">
          <div className="flex-shrink-0 w-48">
            {book.cover_url ? (
              <Image
                src={book.cover_url}
                alt={book.title}
                width={192}
                height={288}
                className="rounded-lg shadow-md object-cover"
              />
            ) : (
              <div className="aspect-[2/3] rounded-lg bg-gray-100 flex items-center justify-center">
                <svg
                  className="h-24 w-24 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <title>Placeholder cover</title>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
          </div>

          <div className="flex-1 space-y-4">
            {book.description && (
              <div className="prose prose-sm max-w-none text-gray-700">
                <p className="whitespace-pre-wrap">{book.description}</p>
              </div>
            )}

            <dl className="space-y-2 text-sm">
              {book.isbn13 && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-500 w-24">ISBN-13</dt>
                  <dd className="text-gray-900">{book.isbn13}</dd>
                </div>
              )}
              {book.isbn10 && !book.isbn13 && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-500 w-24">ISBN-10</dt>
                  <dd className="text-gray-900">{book.isbn10}</dd>
                </div>
              )}
              {book.google_books_id && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-500 w-24">Google Books</dt>
                  <dd className="text-gray-900 font-mono text-xs">{book.google_books_id}</dd>
                </div>
              )}
              {book.openlibrary_id && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-500 w-24">Open Library</dt>
                  <dd className="text-gray-900 font-mono text-xs">{book.openlibrary_id}</dd>
                </div>
              )}
              {book.categories.length > 0 && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-500 w-24">Kategori</dt>
                  <dd className="flex flex-wrap gap-1">
                    {book.categories.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                      >
                        {c}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-gray-200 flex gap-3">
              <Link
                href={`/books/${book.id}/edit`}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition"
              >
                Edit
              </Link>
              <form action={deleteBook} className="flex">
                <input type="hidden" name="id" value={book.id} />
                <button
                  type="submit"
                  onClick={() => window.confirm('Yakin ingin menghapus buku ini?')}
                  className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition"
                >
                  Hapus
                </button>
              </form>
            </div>
          </div>
        </div>
      </article>
    </section>
  )
}
