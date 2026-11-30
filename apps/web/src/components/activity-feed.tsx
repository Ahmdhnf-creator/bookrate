import { withUserContext } from '../lib/db'
import { getUserClaims } from '../lib/supabase'

type ActivityRow = {
  id: string
  actor_id: string
  username: string
  display_name: string | null
  book_id: string | null
  title: string | null
  activity_type: string
  created_at: Date
}

const LABELS: Record<string, string> = {
  BOOK_ADDED: 'menambahkan buku',
  BOOK_STARTED: 'mulai membaca',
  BOOK_FINISHED: 'selesai membaca',
  REVIEW_CREATED: 'menulis ulasan',
  RATING_CREATED: 'memberi rating',
  READING_PROGRESS_UPDATED: 'memperbarui progres baca',
}

export default async function ActivityFeed() {
  const session = await getUserClaims()
  if (!session) return null

  const rows = await withUserContext(session, async (tx) =>
    tx.$queryRawUnsafe<ActivityRow[]>(
      `select a.id, a.actor_id, p.username, p.display_name, a.book_id, b.title,
              a.activity_type, a.created_at
       from public.activities a
       join public.profiles p on p.id = a.actor_id
       left join public.books b on b.id = a.book_id
       where a.actor_id = $1
          or a.actor_id in (
            select following_id from public.follows where follower_id = $1
          )
       order by a.created_at desc
       limit 10`,
      session.sub,
    ),
  ).catch(() => [] as ActivityRow[])

  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-bold text-gray-900">Aktivitas Teman</h2>
      {rows.length === 0 ? (
        <p className="text-gray-500">Belum ada aktivitas.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm"
            >
              <a href={`/users/${r.username}`} className="font-medium text-accent hover:underline">
                {r.display_name ?? r.username}
              </a>{' '}
              {LABELS[r.activity_type] ?? 'beraktivitas'}{' '}
              {r.book_id && r.title && (
                <a href={`/books/${r.book_id}`} className="font-medium text-accent hover:underline">
                  {r.title}
                </a>
              )}{' '}
              <span className="text-gray-400">
                · {new Date(r.created_at).toISOString().slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
