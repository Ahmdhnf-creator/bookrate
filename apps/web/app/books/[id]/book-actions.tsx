'use client'

import type { reading_status } from '@bookrate/db'
import { useTransition } from 'react'
import { rateBook, setLibraryStatus } from './review-actions'

const STATUS_LABEL: Record<reading_status, string> = {
  WANT_TO_READ: 'Want to Read',
  READING: 'Reading',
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
    <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
      {/* Rating */}
      <div>
        <p className="text-sm font-medium text-gray-700">
          Rating kamu {yourRating ? `(${yourRating})` : ''}
        </p>
        <div className="mt-1 flex gap-1">
          {[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((v) => (
            <button
              type="button"
              key={v}
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await rateBook(bookId, v)
                })
              }
              className={`rounded px-2 py-1 text-xs ${yourRating === v ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 hover:bg-gray-100'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      {/* My Library */}
      <div>
        <p className="text-sm font-medium text-gray-700">
          My Library {yourStatus ? `(${STATUS_LABEL[yourStatus]})` : ''}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {(Object.keys(STATUS_LABEL) as reading_status[]).map((s) => (
            <button
              type="button"
              key={s}
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await setLibraryStatus(bookId, s)
                })
              }
              className={`rounded px-3 py-1.5 text-sm ${yourStatus === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 hover:bg-gray-100'}`}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-gray-400">
        <a href="/books/library" className="text-blue-600 hover:underline">
          Lihat My Library
        </a>
      </p>
    </div>
  )
}
