import { withUserContext } from '../../../src/lib/db'
import { getUserClaims } from '../../../src/lib/supabase'

export default async function FollowingPage() {
  const session = await getUserClaims()
  if (!session) return null
  const list = await withUserContext(session, async (tx) => {
    const rows = await tx.follows.findMany({ where: { follower_id: session.sub } })
    const profiles = await Promise.all(
      rows.map((r) => tx.profiles.findUnique({ where: { id: r.following_id } }).catch(() => null)),
    )
    return profiles.filter((p): p is NonNullable<typeof p> => p != null)
  }).catch(() => [])

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        Diikuti <span className="text-gray-400 text-xl">({list.length})</span>
      </h1>
      <div className="mt-6 space-y-2">
        {list.map((u) => (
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
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gray-200" />
            )}
            <div>
              <p className="font-medium text-gray-900">@{u.username}</p>
              {u.display_name && <p className="text-sm text-gray-500">{u.display_name}</p>}
            </div>
          </a>
        ))}
        {list.length === 0 && (
          <p className="text-gray-500 py-8 text-center">Belum mengikuti siapa pun.</p>
        )}
      </div>
    </section>
  )
}
