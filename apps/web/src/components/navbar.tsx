import { withUserContext } from '@bookrate/db'
import { getUserClaims } from '../lib/supabase'
import { IconNotifikasi } from './icons'
import { signOut } from './nav-actions'
import NotificationCenter from './notification-center'

const NAV_LINKS = [
  { href: '/books?sort=popular', label: 'Most Popular' },
  { href: '/books?sort=evaluated', label: 'Last Evaluated' },
  { href: '/books', label: 'Recommended' },
]

type FriendLite = {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
}

export default async function Navbar() {
  const session = await getUserClaims()
  const loggedIn = !!session

  let friends: FriendLite[] = []
  let friendCount = 0
  let unread = 0
  if (session) {
    try {
      const rows = await withUserContext(session, async (tx) =>
        tx.$queryRawUnsafe<{ count: bigint }[]>(
          'select count(*)::bigint as count from public.notifications where user_id = $1 and read = false',
          session.sub,
        ),
      )
      unread = Number(rows[0]?.count ?? 0)
    } catch {
      unread = 0
    }
  }
  if (session) {
    try {
      const data = await withUserContext(session, async (tx) => {
        const rows = await tx.follows.findMany({
          where: { follower_id: session.sub },
          orderBy: { created_at: 'desc' },
        })
        const list = (
          await Promise.all(
            rows.map((r) =>
              tx.profiles
                .findUnique({ where: { id: r.following_id } })
                .then((p) =>
                  p
                    ? {
                        id: p.id,
                        username: p.username,
                        display_name: p.display_name ?? null,
                        avatar_url: p.avatar_url ?? null,
                      }
                    : null,
                )
                .catch(() => null),
            ),
          )
        ).filter((p): p is NonNullable<typeof p> => p != null)
        return { friends: list.slice(0, 8), friendCount: list.length }
      })
      friends = data.friends
      friendCount = data.friendCount
    } catch {
      friends = []
      friendCount = 0
    }
  }

  return (
    <nav className="sticky top-0 z-10 border-b border-[color:var(--color-border,#e7e3dd)] bg-[color:var(--color-background,#f8f6f2)]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        {/* Brand kiri */}
        <a
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-gray-900"
        >
          {/* biome-ignore lint/performance/noImgElement: static local asset */}
          <img src="/logo.png" alt="readora" className="h-8 w-8 rounded-full object-cover" />
          <span>readora</span>
        </a>

        {/* Link kiri */}
        <ul className="flex flex-wrap items-center gap-1">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-accent"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Kanan */}
        <div className="flex flex-wrap items-center gap-1 md:gap-2">
          {loggedIn ? (
            <>
              {/* Notifikasi + aktivitas teman (dropdown CSS-only) */}
              <details className="relative">
                <summary className="relative cursor-pointer list-none rounded px-2 py-1.5 text-gray-600 hover:bg-gray-50 hover:text-accent">
                  <IconNotifikasi className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-medium text-white">
                      {unread}
                    </span>
                  )}
                </summary>
                <div className="absolute right-0 z-20 mt-2">
                  <NotificationCenter />
                </div>
              </details>

              <a
                href="/account"
                className="rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-accent"
              >
                Profil
              </a>

              {/* Teman dropdown (CSS-only) */}
              <details className="relative">
                <summary className="cursor-pointer list-none rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-accent">
                  Teman{friendCount > 0 ? ` (${friendCount})` : ''}
                </summary>
                <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl bg-white p-3 shadow-md">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                    Temanmu
                  </p>
                  {friends.length === 0 ? (
                    <p className="text-sm text-gray-500">Belum ada teman.</p>
                  ) : (
                    <ul className="max-h-64 space-y-1 overflow-auto">
                      {friends.map((f) => (
                        <li key={f.id}>
                          <a
                            href={`/users/${f.username}`}
                            className="flex items-center gap-2 rounded px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            {f.avatar_url ? (
                              // biome-ignore lint/performance/noImgElement: arbitrary avatar host
                              <img
                                src={f.avatar_url}
                                alt={f.username}
                                className="h-6 w-6 rounded-full object-cover"
                              />
                            ) : (
                              <span
                                className="h-6 w-6 rounded-full bg-gray-200"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">{f.display_name ?? f.username}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <a
                    href="/users"
                    className="mt-2 block rounded px-2 py-1.5 text-sm font-medium text-accent hover:bg-gray-50"
                  >
                    Cari teman lain →
                  </a>
                  <a
                    href="/friends"
                    className="mt-1 block rounded px-2 py-1.5 text-xs text-gray-400 hover:bg-gray-50"
                  >
                    Kelola teman →
                  </a>
                </div>
              </details>

              <form action={signOut} className="ml-2">
                <button
                  type="submit"
                  className="rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-red-600"
                >
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <a
                href="/login"
                className="rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-accent"
              >
                Login
              </a>
              <a
                href="/register"
                className="rounded-2xl bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent/90"
              >
                Sign In
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
