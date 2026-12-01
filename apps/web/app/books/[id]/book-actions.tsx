'use client'

import type { reading_status } from '@bookrate/db'
import { useTransition } from 'react'
import { rateBook, setLibraryStatus } from './review-actions'

const STATUS_LABEL: Record<reading_status, string> = {
  WANT_TO_READ: 'Want to Read',
  READING: 'Currently Reading',
  FINISHED: 'Finished',
}

export default function BookActions({
  bookId,
  yourRating,
  yourStatus,
}: {
  bookId: string
  yourRating: number | null
  yourStatus: reading_status | null
}) {
  const [pending, start] = useTransition()

  return (
    <div className="flex flex-wrap gap-2">
      <div className="flex items-center gap-1 rounded-full border border-home-outline bg-white px-3 py-1.5">
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            type="button"
            disabled={pending}
            aria-label={`Beri rating ${v}`}
            onClick={() =>
              start(async () => {
                await rateBook(bookId, v)
              })
            }
            className={`p-0.5 ${yourRating !== null && v <= yourRating ? 'text-home-yellow' : 'text-home-outline-variant'}`}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              star
            </span>
          </button>
        ))}
      </div>

      {(Object.keys(STATUS_LABEL) as reading_status[]).map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await setLibraryStatus(bookId, s)
            })
          }
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${
            yourStatus === s
              ? 'bg-home-orange text-home-on-orange-soft'
              : 'border border-home-outline bg-white text-home-secondary-text hover:bg-home-mint-soft'
          }`}
        >
          {STATUS_LABEL[s]}
        </button>
      ))}
      <a
        href="/books/library"
        className="self-center text-xs font-medium text-home-purple hover:underline"
      >
        My Library
      </a>
    </div>
  )
}
