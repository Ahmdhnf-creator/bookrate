import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

// reuse toggleFollow (follows) — teman = follow (a)
async function addFriendForm(formData: FormData): Promise<void> {
  'use server'
  const { toggleFollow } = await import('../books/[id]/review-actions')
  await toggleFollow((formData.get('id') as string) ?? '')
}

export default async function FriendsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { q } = await searchParams
  const query = q?.trim()

  const { friends, allUsers } = await withUserContext(session, async (tx) => {
    const rows = await tx.follows.findMany({ where: { follower_id: session.sub } }) // siapa kamu ikuti
    const friends = (
      await Promise.all(
        rows.map((r) =>
          tx.profiles.findUnique({ where: { id: r.following_id } }).catch(() => null),
        ),
      )
    ).filter((p): p is NonNullable<typeof p> => p != null)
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
    return { friends, allUsers }
  }).catch(() => ({ friends: [], allUsers: [] }))

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Teman</h1>
      <p className="mt-1 text-sm text-gray-500">teman = follow; langsung tanpa accept.</p>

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
              <form action={addFriendForm}>
                <input type="hidden" name="id" value={u.id} />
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

      <section className="mt-8">
        <h2 className="text-lg font-bold text-gray-900">Teman kamu ({friends.length})</h2>
        <div className="mt-3 space-y-2">
          {friends.map((u) => (
            <a
              key={u.id}
              href={`/users/${u.username}`}
              className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm hover:bg-gray-50"
            >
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
          ))}
          {friends.length === 0 && <p className="text-gray-500 py-4">Belum ada teman.</p>}
        </div>
      </section>
    </section>
  )
}
