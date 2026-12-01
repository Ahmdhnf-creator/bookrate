'use client'

import { useState, useTransition } from 'react'
import { publishReview } from '../../app/books/[id]/review-actions'

const STARS = [1, 2, 3, 4, 5]

export default function EvaluationPanel({
  bookId,
  yourRating,
}: {
  bookId: string
  yourRating: number | null
}) {
  const [rating, setRating] = useState<number | null>(yourRating)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [pending, start] = useTransition()

  return (
    <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 border-b border-home-outline px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
      <div className="flex flex-col gap-3 lg:col-span-4">
        <h2 className="font-home-display text-2xl font-semibold text-home-dark-text">
          Your Evaluation
        </h2>
        <p className="text-base text-home-secondary-text">
          Beri rating dan bagikan perspektifmu kepada pembaca lain.
        </p>
        <div className="flex items-center gap-1 pt-2">
          {STARS.map((n) => (
            <button
              key={n}
              type="button"
              disabled={pending}
              aria-label={`Beri ${n} bintang`}
              onClick={() => setRating(n)}
              className={`p-1 ${rating !== null && n <= rating ? 'text-home-yellow' : 'text-home-outline-variant'}`}
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                star
              </span>
            </button>
          ))}
        </div>
        <p className="text-sm text-home-dark-text">
          {msg ?? (rating ? `Rating kamu: ${rating} dari 5 bintang` : 'Belum ada rating')}
        </p>
      </div>

      <form
        className="flex flex-col gap-4 lg:col-span-8"
        onSubmit={(e) => {
          e.preventDefault()
          if (rating === null || !text.trim()) {
            setMsg('Pilih rating dan tulis ulasan terlebih dahulu.')
            return
          }
          start(async () => {
            const r = await publishReview(bookId, rating, text)
            if (r.status === 'saved') {
              setMsg('Ulasan tersimpan.')
              setText('')
            } else if (r.status === 'invalid') {
              setMsg('Ulasan tidak valid.')
            } else {
              setMsg('Gagal menyimpan ulasan.')
            }
          })
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-home-dark-text">Tulis Ulasan</span>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Apa yang membekas setelah membaca?"
            className="w-full rounded border border-home-outline-variant bg-white p-4 text-base text-home-dark-text placeholder:text-home-secondary-text focus:border-home-blue focus:ring-1 focus:ring-home-blue"
          />
        </label>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pending || !text.trim()}
            className="rounded bg-home-coral px-6 py-2.5 text-sm font-medium text-home-on-coral-soft hover:bg-home-orange"
          >
            Publish Review
          </button>
        </div>
      </form>
    </section>
  )
}
