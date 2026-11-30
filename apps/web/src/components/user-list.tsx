export type UserListItem = {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
}

/** Daftar user (pengikut/diikuti). */
export default function UserList({ title, users }: { title: string; users: UserListItem[] }) {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        {title} <span className="text-gray-400 text-xl">({users.length})</span>
      </h1>
      <div className="mt-6 space-y-2">
        {users.map((u) => (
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
              <div className="h-10 w-10 rounded-full bg-gray-200" aria-hidden="true" />
            )}
            <div>
              <p className="font-medium text-gray-900">@{u.username}</p>
              {u.display_name && <p className="text-sm text-gray-500">{u.display_name}</p>}
            </div>
          </a>
        ))}
        {users.length === 0 && <p className="text-gray-500 py-8 text-center">Belum ada.</p>}
      </div>
    </section>
  )
}
