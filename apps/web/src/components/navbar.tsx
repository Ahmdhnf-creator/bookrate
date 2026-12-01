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
  let username = ''
  let avatarUrl: string | null = null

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
        const unreadRows = await tx.$queryRawUnsafe<{ count: bigint }[]>(
          'select count(*)::bigint as count from public.notifications where user_id = $1 and read = false',
          session.sub,
        )
        const me = await tx.profiles.findUnique({ where: { id: session.sub } }).catch(() => null)
        return {
          friends: list.slice(0, 8),
          friendCount: list.length,
          unread: Number(unreadRows[0]?.count ?? 0),
          username: me?.username ?? '',
          avatarUrl: me?.avatar_url ?? null,
        }
      })
      friends = data.friends
      friendCount = data.friendCount
      unread = data.unread
      username = data.username
      avatarUrl = data.avatarUrl
    } catch {
      friends = []
      friendCount = 0
      unread = 0
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-home-outline bg-home-cream font-home-body text-home-dark-text">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="/" className="flex items-center gap-2.5 rounded">
          <span className="flex h-9 w-9 items-center justify-center rounded bg-gradient-to-br from-home-purple via-home-pink to-home-orange text-home-on-primary shadow-sm">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu_book
            </span>
          </span>
          <span className="font-home-display text-xl font-semibold tracking-tight">Readora</span>
        </a>

        {/* Primary nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-home-dark-text hover:text-home-purple"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Right group */}
        {!loggedIn ? (
          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="rounded px-3 py-2 text-sm font-medium hover:bg-home-blue-soft"
            >
              Login
            </a>
            <a
              href="/register"
              className="rounded bg-home-purple px-4 py-2 text-sm font-medium text-white hover:bg-home-purple/90"
            >
              Sign In
            </a>
          </div>
        ) : (
          <div className="hidden items-center gap-3 md:flex">
            {/* Bell */}
            <details className="relative">
              <summary className="relative inline-flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-home-outline bg-white hover:bg-home-yellow-soft">
                <span className="sr-only">Notifikasi</span>
                <IconNotifikasi className="h-5 w-5 text-home-blue" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-home-coral px-1.5 text-[11px] font-medium text-home-on-coral-soft">
                    {unread}
                  </span>
                )}
              </summary>
              <div className="absolute right-0 z-50 mt-2">
                <NotificationCenter />
              </div>
            </details>

            {/* Friends */}
            <details className="relative">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded px-3 py-2 text-sm font-medium hover:bg-home-mint-soft">
                <span
                  className="material-symbols-outlined text-base text-home-mint"
                  aria-hidden="true"
                >
                  group
                </span>
                Teman{friendCount > 0 ? ` (${friendCount})` : ''}
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  expand_more
                </span>
              </summary>
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-md border border-home-outline bg-white py-1.5 shadow-md">
                <a href="/friends" className="block px-4 py-2 text-sm hover:bg-home-mint-soft">
                  My Friends
                </a>
                <a href="/users" className="block px-4 py-2 text-sm hover:bg-home-blue-soft">
                  Discover Readers
                </a>
                <a
                  href="/notifications"
                  className="block px-4 py-2 text-sm hover:bg-home-pink-soft"
                >
                  Reading Activity
                </a>
                <a href="/users" className="block px-4 py-2 text-sm hover:bg-home-yellow-soft">
                  Cari teman lain
                </a>
                {friends.length > 0 && (
                  <ul className="border-t border-home-outline px-2 py-1">
                    {friends.map((f) => (
                      <li key={f.id}>
                        <a
                          href={`/users/${f.username}`}
                          className="block truncate rounded px-2 py-1.5 text-sm hover:bg-gray-50"
                        >
                          {f.display_name ?? f.username}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>

            {/* Profile pill */}
            <a
              href="/account"
              className="inline-flex items-center gap-2 rounded-full border border-home-outline bg-white py-1 pl-1.5 pr-3.5 hover:bg-home-pink-soft"
            >
              {/* biome-ignore lint/performance/noImgElement: arbitrary avatar host */}
              <img
                src={avatarUrl ?? '/logo.png'}
                alt="readora"
                className="h-7 w-7 rounded-full object-cover ring-2 ring-home-orange"
              />
              <span className="text-sm font-medium">{username || 'Profil'}</span>
            </a>

            {/* Logout */}
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded px-3 py-2 text-sm font-medium text-home-secondary-text hover:bg-home-red-soft hover:text-home-red"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  logout
                </span>
                Logout
              </button>
            </form>
          </div>
        )}

        {/* Mobile */}
        <details className="relative md:hidden">
          <summary className="inline-flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded border border-home-outline bg-white">
            <span className="sr-only">Open menu</span>
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              menu
            </span>
          </summary>
          <nav
            id="mobile-drawer"
            aria-label="Mobile navigation"
            className="absolute right-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded border border-home-outline bg-white p-4 shadow-md"
          >
            {NAV_LINKS.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                className={`rounded px-3 py-2 text-sm font-medium hover:bg-home-${['blue-soft', 'mint-soft', 'pink-soft'][i]}`}
              >
                {l.label}
              </a>
            ))}
            <a href="/friends" className="rounded px-3 py-2 text-sm hover:bg-home-yellow-soft">
              Friends &amp; Readers
            </a>
            <a href="/notifications" className="rounded px-3 py-2 text-sm hover:bg-home-coral-soft">
              Notifikasi
            </a>
            <a href="/account" className="rounded px-3 py-2 text-sm hover:bg-home-lavender-soft">
              Profil / Akun
            </a>
          </nav>
        </details>
      </div>
    </header>
  )
}
