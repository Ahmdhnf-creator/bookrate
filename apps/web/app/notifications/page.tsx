import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

type NotifRow = {
  id: string
  notification_type: string
  actor_id: string | null
  username: string | null
  book_id: string | null
  title: string | null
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

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { tab: tabParam } = await searchParams
  const tab = tabParam === 'aktivitas' ? 'aktivitas' : 'notifikasi'

  const data = await withUserContext(session, async (tx) => {
    const notifications = await tx.$queryRawUnsafe<NotifRow[]>(
      `select n.id, n.notification_type, n.actor_id, p.username,
              r.book_id, b.title, n.created_at
       from public.notifications n
       left join public.profiles p on p.id = n.actor_id
       left join public.reviews r on r.id = n.review_id
       left join public.books b on b.id = r.book_id
       where n.user_id = $1
       order by n.created_at desc
       limit 50`,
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
       limit 50`,
      session.sub,
    )
    return { notifications, activities }
  }).catch(() => ({ notifications: [] as NotifRow[], activities: [] as ActivityRow[] }))

  const date = (d: Date) => new Date(d).toISOString().slice(0, 10)

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">Notifikasi</h1>

      {/* Tab */}
      <nav className="mt-4 flex gap-4 border-b pb-3 text-sm" aria-label="Jenis riwayat">
        <a
          href="/notifications?tab=notifikasi"
          className={tab === 'notifikasi' ? 'font-semibold text-accent' : 'text-gray-400'}
        >
          Notifikasi
        </a>
        <a
          href="/notifications?tab=aktivitas"
          className={tab === 'aktivitas' ? 'font-semibold text-accent' : 'text-gray-400'}
        >
          Aktivitas
        </a>
      </nav>

      {tab === 'notifikasi' ? (
        <section className="mt-6">
          {data.notifications.length === 0 ? (
            <p className="text-gray-500">Belum ada notifikasi.</p>
          ) : (
            <ul className="space-y-2">
              {data.notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm"
                >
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
                  {n.book_id && n.title && (
                    <a
                      href={`/books/${n.book_id}`}
                      className="font-medium text-accent hover:underline"
                    >
                      {n.title}
                    </a>
                  )}
                  <span className="text-gray-400"> · {date(n.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="mt-6">
          {data.activities.length === 0 ? (
            <p className="text-gray-500">Belum ada aktivitas.</p>
          ) : (
            <ul className="space-y-2">
              {data.activities.map((a) => (
                <li
                  key={a.id}
                  className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm"
                >
                  <a
                    href={`/users/${a.username}`}
                    className="font-medium text-accent hover:underline"
                  >
                    {a.display_name ?? a.username}
                  </a>{' '}
                  {ACTIVITY_LABELS[a.activity_type] ?? 'beraktivitas'}{' '}
                  {a.book_id && a.title && (
                    <a
                      href={`/books/${a.book_id}`}
                      className="font-medium text-accent hover:underline"
                    >
                      {a.title}
                    </a>
                  )}
                  <span className="text-gray-400"> · {date(a.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  )
}
