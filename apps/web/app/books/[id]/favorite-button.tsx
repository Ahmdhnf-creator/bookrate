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
      className={`rounded-full border border-home-red px-4 py-2 text-sm font-medium transition ${fav ? 'bg-home-pink text-home-on-pink-soft' : 'bg-white text-home-secondary-text hover:bg-home-pink-soft'}`}
    >
      {fav ? '★ Favorit' : '☆ Tandai Favorit'}
    </button>
  )
}
