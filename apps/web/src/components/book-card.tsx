import Image from 'next/image'
import Link from 'next/link'

export type BookCardData = {
  id?: string
  title: string
  authors: string[]
  cover_url?: string | null
  published_date?: string | null
  href?: string
}

export default function BookCard({ book }: { book: BookCardData }) {
  const inner = (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[2/3] w-full bg-gray-100">
        {book.cover_url ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            className="object-cover"
            sizes="(max-width:640px)50vw,33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg
              className="h-10 w-10 text-gray-300"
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
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 font-medium text-gray-900 group-hover:text-blue-600">
          {book.title}
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-gray-500">
          {book.authors.join(', ') || 'Penulis tidak diketahui'}
        </p>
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
