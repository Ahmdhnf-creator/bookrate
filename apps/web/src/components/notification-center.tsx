import { withUserContext } from '../lib/db'
import { getUserClaims } from '../lib/supabase'

type NotifRow = {
  id: string
  notification_type: string
  actor_id: string | null
  review_id: string | null
  username: string | null
  book_id: string | null
  created_at: Date
}

type ActivityRow = {
  id: string
  username: string
  display_name: string | null
  book_id: string | null
  title: string | null
  activity_type: string
  created_at: Date
}

const NOTIF_LABELS: Record<string, string> = {
  NEW_FOLLOWER: 'mengikuti kamu',
  REVIEW_LIKED: 'menyukai ulasanmu',
  REVIEW_COMMENTED: 'berkomentar pada ulasanmu',
}

const ACTIVITY_LABELS: Record<string, string> = {
  BOOK_ADDED: 'menambahkan buku',
  BOOK_STARTED: 'mulai membaca',
  BOOK_FINISHED: 'selesai membaca',
  REVIEW_CREATED: 'menulis ulasan',
  RATING_CREATED: 'memberi rating',
  READING_PROGRESS_UPDATED: 'memperbarui progres baca',
}

export default async function NotificationCenter() {
  const session = await getUserClaims()
  if (!session) return null

  const data = await withUserContext(session, async (tx) => {
    const notifications = await tx.$queryRawUnsafe<NotifRow[]>(
      `select n.id, n.notification_type, n.actor_id, n.review_id, p.username,
              r.book_id, n.created_at
       from public.notifications n
       left join public.profiles p on p.id = n.actor_id
       left join public.reviews r on r.id = n.review_id
       where n.user_id = $1
       order by n.created_at desc
       limit 5`,
      session.sub,
    )
    const activities = await tx.$queryRawUnsafe<ActivityRow[]>(
      `select a.id, p.username, p.display_name, a.book_id, b.title,
              a.activity_type, a.created_at
       from public.activities a
       join public.profiles p on p.id = a.actor_id
       left join public.books b on b.id = a.book_id
       where a.actor_id = $1
          or a.actor_id in (
            select following_id from public.follows where follower_id = $1
          )
       order by a.created_at desc
       limit 5`,
      session.sub,
    )
    return { notifications, activities }
  }).catch(() => ({ notifications: [] as NotifRow[], activities: [] as ActivityRow[] }))

  return (
    <div className="w-80 max-w-[calc(100vw-2rem)] rounded-md border border-home-outline bg-white p-4 shadow-md">
      <div className="flex items-center justify-between border-b border-home-outline pb-3">
        <span className="text-sm font-medium">Notifications</span>
        <a href="/notifications" className="text-xs font-medium text-home-blue hover:underline">
          View All
        </a>
      </div>
      {data.notifications.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada notifikasi.</p>
      ) : (
        <ul className="max-h-60 space-y-1 overflow-auto">
          {data.notifications.map((n) => (
            <li key={n.id} className="rounded px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-50">
              {n.actor_id && n.username ? (
                <a
                  href={`/users/${n.username}`}
                  className="font-medium text-accent hover:underline"
                >
                  {n.username}
                </a>
              ) : (
                <span className="font-medium text-gray-900">Sistem</span>
              )}{' '}
              {NOTIF_LABELS[n.notification_type] ?? 'memberi notifikasi'}{' '}
              {n.book_id && (
                <a href={`/books/${n.book_id}`} className="text-accent hover:underline">
                  lihat
                </a>
              )}
              <span className="text-gray-400">
                {' '}
                · {new Date(n.created_at).toISOString().slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mb-2 mt-4 border-t border-home-outline pt-3 text-xs font-medium uppercase tracking-wide text-home-secondary-text">
        Aktivitas Teman
      </h3>
      {data.activities.length === 0 ? (
        <p className="text-sm text-gray-500">Belum ada aktivitas.</p>
      ) : (
        <ul className="max-h-60 space-y-1 overflow-auto">
          {data.activities.map((a) => (
            <li key={a.id} className="rounded px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-50">
              <a href={`/users/${a.username}`} className="font-medium text-accent hover:underline">
                {a.display_name ?? a.username}
              </a>{' '}
              {ACTIVITY_LABELS[a.activity_type] ?? 'beraktivitas'}{' '}
              {a.book_id && a.title && (
                <a href={`/books/${a.book_id}`} className="font-medium text-accent hover:underline">
                  {a.title}
                </a>
              )}
              <span className="text-gray-400">
                {' '}
                · {new Date(a.created_at).toISOString().slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <a
        href="/notifications"
        className="mt-3 block rounded text-center text-sm font-medium text-accent hover:bg-gray-50"
      >
        Lihat semua notifikasi
      </a>
    </div>
  )
}
