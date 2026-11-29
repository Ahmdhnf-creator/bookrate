import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'
import { acceptFriend, removeFriend, requestFriend } from './actions'

export default async function FriendsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { q } = await searchParams
  const query = q?.trim()

  const { friends, incoming, allUsers } = await withUserContext(session, async (tx) => {
    // teman mutual accepted
    const fr = await tx.friendships
      .findMany({
        where: {
          status: 'accepted',
          OR: [{ requester_id: session.sub }, { addressee_id: session.sub }],
        },
      })
      .catch(() => [])
    const friendIds = fr.map((f) =>
      f.requester_id === session.sub ? f.addressee_id : f.requester_id,
    )
    const friends = (
      await Promise.all(
        friendIds.map((id) => tx.profiles.findUnique({ where: { id } }).catch(() => null)),
      )
    ).filter((p): p is NonNullable<typeof p> => p != null)
    // permintaan masuk pending
    const inc = await tx.friendships
      .findMany({ where: { addressee_id: session.sub, status: 'pending' } })
      .catch(() => [])
    const incoming = (
      await Promise.all(
        inc.map((f) => tx.profiles.findUnique({ where: { id: f.requester_id } }).catch(() => null)),
      )
    ).filter((p): p is NonNullable<typeof p> => p != null)
    // pencarian user lain
    const allUsers = query
      ? await tx.profiles
          .findMany({
            where: {
              OR: [
                { username: { contains: query, mode: 'insensitive' } },
                { display_name: { contains: query, mode: 'insensitive' } },
              ],
            },
            take: 20,
          })
          .catch(() => [])
      : []
    return { friends, incoming, allUsers }
  }).catch(() => ({ friends: [], incoming: [], allUsers: [] }))

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Teman</h1>

      {/* permintaan masuk */}
      {incoming.length > 0 && (
        <section className="mt-4 rounded-2xl bg-accent/10 p-4">
          <h2 className="font-bold text-gray-900">Permintaan Teman ({incoming.length})</h2>
          <div className="mt-2 space-y-2">
            {incoming.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-xl bg-white p-2">
                <span>@{u.username}</span>
                <form
                  action={async () => {
                    await acceptFriend(u.id)
                  }}
                >
                  <button
                    type="submit"
                    className="rounded-xl bg-accent px-3 py-1.5 text-sm text-white"
                  >
                    Terima
                  </button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* form pencarian user lain */}
      <form method="get" className="mt-6 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query ?? ''}
          placeholder="Cari username / nama…"
          className="w-full rounded-xl bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          Cari
        </button>
      </form>

      {/* hasil pencarian + Tambahkan teman */}
      {query && (
        <div className="mt-4 space-y-2">
          {allUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm"
            >
              <a
                href={`/users/${u.username}`}
                className="font-medium text-gray-900 hover:underline"
              >
                @{u.username}
              </a>
              <form
                action={async () => {
                  await requestFriend(u.id)
                }}
              >
                <button
                  type="submit"
                  className="rounded-xl bg-accent px-3 py-1.5 text-sm text-white"
                >
                  Tambahkan teman
                </button>
              </form>
            </div>
          ))}
          {allUsers.length === 0 && (
            <p className="text-gray-500 py-4 text-center">Tidak ada pengguna.</p>
          )}
        </div>
      )}

      {/* tabel teman */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-gray-900">Teman kamu ({friends.length})</h2>
        <div className="mt-3 space-y-2">
          {friends.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm"
            >
              <a href={`/users/${u.username}`} className="flex items-center gap-3">
                {u.avatar_url ? (
                  // biome-ignore lint/performance/noImgElement: arbitrary avatar host
                  <img
                    src={u.avatar_url}
                    alt={u.username}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-gray-200" />
                )}
                <span className="font-medium text-gray-900">@{u.username}</span>
              </a>
              <form
                action={async () => {
                  await removeFriend(u.id)
                }}
              >
                <button type="submit" className="text-sm text-red-500 hover:underline">
                  Hapus
                </button>
              </form>
            </div>
          ))}
          {friends.length === 0 && (
            <p className="text-gray-500 py-4">Belum ada teman. Cari pengguna di atas.</p>
          )}
        </div>
      </section>
    </section>
  )
}
