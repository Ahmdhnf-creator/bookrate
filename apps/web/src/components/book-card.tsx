import Image from 'next/image'
import Link from 'next/link'

export type BookCardData = {
  id?: string
  title: string
  authors: string[]
  cover_url?: string | null
  published_date?: string | null
  href?: string
  rating?: number | null
  reviewCount?: number
  categories?: string[]
  accent?: string
  coverFit?: 'cover' | 'contain'
}

export default function BookCard({ book }: { book: BookCardData }) {
  const inner = (
    <article
      className={`group flex w-full flex-col gap-3 rounded-md border-t-4 border border-home-outline bg-white p-3 shadow-sm transition-transform duration-150 hover:-translate-y-0.5 ${book.accent ?? 'border-t-home-blue'}`}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-sm bg-home-surface-container">
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            className={book.coverFit === 'contain' ? 'object-contain' : 'object-cover'}
            sizes="(max-width:640px)50vw,33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg
              className="h-10 w-10 text-home-outline-variant"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <title>No cover</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap gap-1.5">
          <span className="self-start rounded-full bg-home-blue-soft px-2.5 py-0.5 text-[11px] font-medium text-home-on-secondary">
            {book.categories?.[0] ?? 'Buku'}
          </span>
          {book.reviewCount != null && (
            <span className="self-start rounded-full bg-home-surface-container px-2.5 py-0.5 text-[11px] font-medium text-home-secondary-text">
              {book.reviewCount} ulasan
            </span>
          )}
        </div>
        <h3 className="line-clamp-2 text-base font-semibold text-home-dark-text group-hover:text-home-blue">
          {book.title}
        </h3>
        <p className="line-clamp-1 text-sm text-home-secondary-text">
          {book.authors.join(', ') || 'Penulis tidak diketahui'}
        </p>
        {book.rating != null && (
          <div className="flex items-center gap-1 pt-0.5 tabular-nums">
            <span
              className="material-symbols-outlined text-base text-home-yellow"
              aria-hidden="true"
            >
              star
            </span>
            <span className="text-xs font-medium text-home-dark-text">
              {book.rating.toFixed(1)}
            </span>
          </div>
        )}
      </div>
    </article>
  )
  return book.href ? (
    <Link href={book.href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  )
}
