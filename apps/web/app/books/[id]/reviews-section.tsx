'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { addComment, deleteComment, deleteReview, toggleLike } from './review-actions'

export type ReviewView = {
  id: string
  user_id: string
  rating: number
  title: string | null
  content: string | null
  created_at: string
  likesCount: number
  likedByMe: boolean
  comments: { id: string; user_id: string; content: string; created_at: string }[]
}

export default function ReviewsSection({
  reviews,
  me,
}: {
  reviews: ReviewView[]
  me: string | null
}) {
  if (reviews.length === 0)
    return <p className="text-gray-500">Belum ada ulasan. Jadi yang pertama!</p>
  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} me={me} />
      ))}
    </div>
  )
}

function ReviewCard({ review, me }: { review: ReviewView; me: string | null }) {
  const [pending, start] = useTransition()
  const router = useRouter()
  const [liked, setLiked] = useState(review.likedByMe)
  const [count, setCount] = useState(review.likesCount)
  const [comments, setComments] = useState(review.comments)
  const [text, setText] = useState('')

  return (
    <article className="rounded-2xl  shadow-sm bg-white p-4">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>★ {review.rating.toFixed(1)}</span>
        <span>{new Date(review.created_at).toISOString().slice(0, 10)}</span>
      </div>
      {review.title && <h4 className="mt-1 font-semibold text-gray-900">{review.title}</h4>}
      {review.content && <p className="mt-1 text-gray-700 whitespace-pre-wrap">{review.content}</p>}

      {me === review.user_id && (
        <button
          type="button"
          disabled={pending}
          className="mt-2 text-xs text-gray-400 hover:text-red-600 disabled:opacity-50"
          onClick={() =>
            start(async () => {
              if ((await deleteReview(review.id)).status === 'deleted') router.refresh()
            })
          }
        >
          hapus ulasan
        </button>
      )}

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          disabled={pending || !me}
          onClick={() =>
            start(async () => {
              const r = await toggleLike(review.id)
              if (r.status !== 'unauthenticated') {
                setLiked(r.status === 'liked')
                setCount((c) => c + (r.status === 'liked' ? 1 : -1))
              }
            })
          }
          className={`rounded px-2 py-1 text-sm ${liked ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          ♥ {count}
        </button>
      </div>

      {/* Komentar */}
      <div className="mt-3   pt-3">
        {comments.map((c) => (
          <div key={c.id} className="mb-1 flex items-start justify-between text-sm">
            <span className="text-gray-700">{c.content}</span>
            {me === c.user_id && (
              <button
                type="button"
                className="text-xs text-gray-400 hover:text-red-600"
                onClick={() =>
                  start(async () => {
                    await deleteComment(c.id)
                    setComments((cs) => cs.filter((x) => x.id !== c.id))
                  })
                }
              >
                hapus
              </button>
            )}
          </div>
        ))}
        {me && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const v = text
              if (!v.trim()) return
              start(async () => {
                const r = await addComment(review.id, v)
                if (r.status === 'saved')
                  setComments((cs) => [
                    ...cs,
                    {
                      id: `tmp-${Date.now()}`,
                      user_id: me,
                      content: v.trim(),
                      created_at: new Date().toISOString(),
                    },
                  ])
                setText('')
              })
            }}
            className="mt-2 flex gap-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis komentar…"
              className="flex-1 rounded  px-2 py-1 text-sm"
            />
            <button type="submit" className="rounded bg-gray-800 px-3 py-1 text-sm text-white">
              Komentar
            </button>
          </form>
        )}
      </div>
    </article>
  )
}
