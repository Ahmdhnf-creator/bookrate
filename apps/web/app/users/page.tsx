import { withUserContext } from '../../src/lib/db'
import { getUserClaims } from '../../src/lib/supabase'

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await getUserClaims()
  if (!session) return null
  const { q } = await searchParams
  const query = q?.trim()

  const users = await withUserContext(session, async (tx) => {
    return tx.profiles.findMany({
      where: query
        ? {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { display_name: { contains: query, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { username: 'asc' },
      take: 50,
    })
  }).catch(() => [])

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Cari Pengguna</h1>
      <form method="get" className="mt-4 flex gap-2">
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
      <div className="mt-6 space-y-2">
        {users.map((u) => (
          <UserRow key={u.id} u={u} />
        ))}
        {users.length === 0 && (
          <p className="text-gray-500 py-8 text-center">Tidak ada pengguna.</p>
        )}
      </div>
    </section>
  )
}

function UserRow({
  u,
}: {
  u: { id: string; username: string; display_name: string | null; avatar_url: string | null }
}) {
  return (
    <a
      href={`/users/${u.username}`}
      className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm hover:bg-gray-50"
    >
      {u.avatar_url ? (
        // biome-ignore lint/performance/noImgElement: arbitrary avatar host
        <img src={u.avatar_url} alt={u.username} className="h-10 w-10 rounded-full object-cover" />
      ) : (
        <div className="h-10 w-10 rounded-full bg-gray-200" aria-hidden="true" />
      )}
      <div>
        <p className="font-medium text-gray-900">@{u.username}</p>
        {u.display_name && <p className="text-sm text-gray-500">{u.display_name}</p>}
      </div>
    </a>
  )
}
