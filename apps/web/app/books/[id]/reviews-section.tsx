'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { addComment, deleteComment, deleteReview, toggleFollow, toggleLike } from './review-actions'

export type ReviewView = {
  id: string
  user_id: string
  rating: number
  title: string | null
  content: string | null
  created_at: string
  likesCount: number
  likedByMe: boolean
  followingByMe: boolean
  comments: { id: string; user_id: string; content: string; created_at: string }[]
}

type ProfileLite = { username: string; display_name: string | null; avatar_url: string | null }

export default function ReviewsSection({
  reviews,
  me,
  profiles,
}: {
  reviews: ReviewView[]
  me: string | null
  profiles?: Map<string, ProfileLite>
}) {
  if (reviews.length === 0)
    return <p className="text-gray-500">Belum ada ulasan. Jadi yang pertama!</p>
  return (
    <div className="space-y-8">
      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} me={me} profiles={profiles} />
      ))}
    </div>
  )
}

function Avatar({ uid, profiles }: { uid: string; profiles?: Map<string, ProfileLite> }) {
  const p = profiles?.get(uid)
  if (p?.avatar_url) {
    return (
      // biome-ignore lint/performance/noImgElement: arbitrary avatar host
      <img src={p.avatar_url} alt={p.username} className="h-10 w-10 rounded-full object-cover" />
    )
  }
  return (
    <span
      className="flex h-10 w-10 items-center justify-center rounded-full bg-home-purple text-sm font-semibold text-white"
      title={p?.username ?? 'Pembaca'}
    >
      {(p?.display_name ?? p?.username ?? 'Pembaca').slice(0, 1).toUpperCase()}
    </span>
  )
}

function ReviewCard({
  review,
  me,
  profiles,
}: {
  review: ReviewView
  me: string | null
  profiles?: Map<string, ProfileLite>
}) {
  const [pending, start] = useTransition()
  const router = useRouter()
  const [liked, setLiked] = useState(review.likedByMe)
  const [count, setCount] = useState(review.likesCount)
  const [comments, setComments] = useState(review.comments)
  const [text, setText] = useState('')
  const [following, setFollowing] = useState(review.followingByMe)

  const author = profiles?.get(review.user_id)
  const date = (s: string) => s.slice(0, 10)

  return (
    <article className="flex flex-col gap-5 rounded-md border border-home-outline bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar uid={review.user_id} profiles={profiles} />
          <div>
            <a
              href={`/users/${author?.username ?? ''}`}
              className="text-base font-semibold text-home-dark-text hover:text-home-blue"
            >
              {author?.display_name ?? author?.username ?? 'Pembaca'}
            </a>
            <p className="text-xs text-home-secondary-text">
              @{author?.username ?? 'pembaca'} · {date(review.created_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="flex items-center gap-0.5 text-home-yellow tabular-nums"
            title={`${review.rating} dari 5 bintang`}
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              star
            </span>
            {review.rating.toFixed(1)}
          </span>
          {me && me !== review.user_id && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await toggleFollow(review.user_id)
                  if (r.status === 'following') setFollowing(true)
                  else if (r.status === 'unfollowed') setFollowing(false)
                })
              }
              className="rounded-full bg-home-lavender-soft px-3.5 py-1 text-xs font-medium text-home-on-lavender-soft hover:opacity-90"
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
          {me === review.user_id && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await deleteReview(review.id)
                  if (r.status === 'deleted') router.refresh()
                })
              }
              className="text-sm text-home-red hover:underline"
            >
              hapus ulasan
            </button>
          )}
        </div>
      </div>

      {review.title && (
        <h3 className="text-base font-semibold text-home-dark-text">{review.title}</h3>
      )}
      <p className="max-w-prose text-base leading-relaxed text-home-dark-text">{review.content}</p>

      <div className="flex items-center gap-4 border-t border-home-outline pt-2">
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
          className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${liked ? 'text-home-red' : 'text-home-on-pink-soft'}`}
        >
          <span className="material-symbols-outlined text-base text-home-red" aria-hidden="true">
            favorite
          </span>
          {count} Suka
        </button>
        <span className="text-xs text-home-secondary-text tabular-nums">
          {comments.length} Komentar
        </span>
      </div>

      <div className="space-y-4 border-l-2 border-home-turquoise pl-4 sm:pl-6">
        {comments.map((c) => (
          <div key={c.id} className="flex items-start gap-3">
            <Avatar uid={c.user_id} profiles={profiles} />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`/users/${profiles?.get(c.user_id)?.username ?? ''}`}
                  className="text-sm font-medium text-home-dark-text hover:text-home-blue"
                >
                  {profiles?.get(c.user_id)?.display_name ??
                    profiles?.get(c.user_id)?.username ??
                    'Pembaca'}
                </a>
                <span className="text-xs text-home-secondary-text">{date(c.created_at)}</span>
              </div>
              <p className="mt-1 text-sm text-home-secondary-text">{c.content}</p>
              {me === c.user_id && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      await deleteComment(c.id)
                      setComments((cs) => cs.filter((x) => x.id !== c.id))
                    })
                  }
                  className="text-xs text-home-red hover:underline"
                >
                  hapus
                </button>
              )}
            </div>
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
            className="flex items-center gap-2.5 pt-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tambah komentar..."
              aria-label="Tambah komentar"
              className="flex-1 rounded border border-home-outline-variant bg-white px-3.5 py-2 text-sm text-home-dark-text placeholder:text-home-secondary-text focus:border-home-blue focus:ring-1 focus:ring-home-blue"
            />
            <button
              type="submit"
              className="rounded bg-home-blue px-4 py-2 text-xs font-medium text-home-on-secondary hover:bg-home-turquoise"
            >
              Kirim
            </button>
          </form>
        )}
      </div>
    </article>
  )
}
