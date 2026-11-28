'use client'

import { useState, useTransition } from 'react'
import { toggleFavorite } from './favorite-actions'

export default function FavoriteButton({
  bookId,
  initialFavorited,
}: {
  bookId: string
  initialFavorited: boolean
}) {
  const [fav, setFav] = useState(initialFavorited)
  const [pending, start] = useTransition()
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await toggleFavorite(bookId)
          if (r.status !== 'unauthenticated') setFav(r.status === 'favorited')
        })
      }
      className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${fav ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
    >
      {fav ? '★ Favorit' : '☆ Tandai Favorit'}
    </button>
  )
}
