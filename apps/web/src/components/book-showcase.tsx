import type { reading_status } from '@bookrate/db'
import BookActions from '../../app/books/[id]/book-actions'
import FavoriteButton from '../../app/books/[id]/favorite-button'
import ProfileFooter from './profile-footer'

export type ShowcaseBook = {
  id: string
  title: string
  authors: string[]
  cover_url: string | null
  description: string | null
  published_date: string | null
  categories: string[]
}

export default function BookShowcase({
  book,
  avgRating,
  ratingCount,
  yourRating,
  yourStatus,
  progress,
  favorited,
}: {
  book: ShowcaseBook
  avgRating: number | null
  ratingCount: number
  yourRating: number | null
  yourStatus: reading_status | null
  progress: number
  favorited: boolean
}) {
  return (
    <>
      <section className="border-b border-home-outline bg-home-mint-soft">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-xs text-home-on-mint-soft/80"
          >
            <a href="/books" className="hover:text-home-on-mint-soft">
              Book Catalog
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-home-dark-text">{book.title}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="flex flex-col items-center gap-4 lg:col-span-4 lg:items-start">
              <div className="aspect-[2/3] w-full max-w-xs overflow-hidden rounded-md border-2 border-home-turquoise bg-home-surface-container shadow-md">
                {book.cover_url ? (
                  // biome-ignore lint/performance/noImgElement: arbitrary cover host
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span
                    className="flex h-full w-full items-center justify-center text-home-secondary-text"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-4xl">menu_book</span>
                  </span>
                )}
              </div>
              <div className="flex w-full max-w-xs justify-between pt-1 text-xs text-home-on-mint-soft/85">
                <span>{book.categories[0] ?? 'Buku'}</span>
                {book.published_date && <span>Diterbitkan {book.published_date}</span>}
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {book.categories.slice(0, 3).map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-home-blue px-3 py-0.5 text-xs font-medium text-home-on-secondary"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <h1 className="font-home-display text-3xl font-bold leading-tight text-home-dark-text md:text-4xl">
                    {book.title}
                  </h1>
                  <p className="mt-1 text-lg text-home-secondary-text">
                    oleh {book.authors.join(', ') || 'Penulis tidak diketahui'}
                  </p>
                </div>
                <FavoriteButton bookId={book.id} initialFavorited={favorited} />
              </div>

              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                <span className="flex items-center gap-0.5 text-home-yellow">
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    star
                  </span>
                  {avgRating !== null ? avgRating.toFixed(1) : '—'}
                </span>
                <span className="text-base text-home-secondary-text">
                  {ratingCount} ulasan pembaca
                </span>
              </div>

              {book.description && (
                <p className="max-w-prose text-lg leading-relaxed text-home-dark-text">
                  {book.description}
                </p>
              )}

              <div className="flex flex-col gap-5 rounded-md border border-home-outline bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <span className="text-sm font-semibold text-home-dark-text">Status Bacaan</span>
                  <BookActions bookId={book.id} yourRating={yourRating} yourStatus={yourStatus} />
                </div>
                <div className="border-t border-home-outline pt-4">
                  <p className="text-sm text-home-secondary-text">
                    Halaman dibaca: <b className="text-home-dark-text">{progress}</b>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ProfileFooter />
    </>
  )
}
