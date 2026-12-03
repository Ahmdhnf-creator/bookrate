'use client'

import { useTransition } from 'react'
import { openBook } from '../../app/books/open'
import type { BookCandidate } from '../lib/book-search'
import BookCard from './book-card'

/** Kartu buku Open Library-live yang BISA diklik -> auto-simpan + buka + rating. */
export default function OpenBookCard({
  candidate,
  coverFit = 'cover',
}: {
  candidate: BookCandidate
  coverFit?: 'cover' | 'contain'
}) {
  const [pending, start] = useTransition()
  const open = () =>
    start(async () => {
      await openBook(candidate)
    })
  return (
    // biome-ignore lint/a11y/useSemanticElements: <button> cannot wrap <article>; role=button + keyboard is valid a11y
    <div
      role="button"
      tabIndex={0}
      aria-label={`Buka buku ${candidate.title}`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open()
        }
      }}
      className={`block h-full cursor-pointer ${pending ? 'opacity-60' : ''}`}
    >
      <BookCard
        book={{
          title: candidate.title,
          authors: candidate.authors,
          cover_url: candidate.cover_url,
          published_date: candidate.published_date,
          coverFit,
        }}
      />
    </div>
  )
}
