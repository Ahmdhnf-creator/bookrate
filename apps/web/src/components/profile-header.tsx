export type ProfileIdentity = {
  displayName: string
  username: string
  bio: string | null
  avatarUrl: string | null
  badge?: string
}

export type ProfileStats = {
  booksRead: number
  followers: number
  following: number
  statsHref: {
    booksRead: string
    followers: string
    following: string
  }
}

export default function ProfileHeader({
  identity,
  stats,
  action,
}: {
  identity: ProfileIdentity
  stats: ProfileStats
  action?: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden border-b border-home-outline bg-gradient-to-r from-home-yellow-soft via-home-pink-soft to-home-turquoise-soft">
      <div className="h-1.5 w-full bg-gradient-to-r from-home-coral via-home-yellow to-home-turquoise" />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-home-outline bg-white p-6 shadow-sm sm:p-8 md:flex-row md:items-center">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-home-coral bg-home-surface-container shadow-sm sm:h-28 sm:w-28">
                {identity.avatarUrl ? (
                  // biome-ignore lint/performance/noImgElement: arbitrary avatar host
                  <img
                    src={identity.avatarUrl}
                    alt={identity.username}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span
                    className="material-symbols-outlined text-3xl text-home-secondary-text"
                    aria-hidden="true"
                  >
                    person
                  </span>
                )}
              </div>
              <span
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-home-yellow text-home-on-accent shadow-sm"
                title="Pembaca antusias"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-home-display text-2xl font-semibold text-home-dark-text md:text-3xl">
                  {identity.displayName}
                </h1>
                {identity.badge && (
                  <span className="rounded-full border border-home-mint bg-home-mint-soft px-2.5 py-0.5 text-xs font-medium text-home-on-mint-soft">
                    {identity.badge}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-home-secondary-text">@{identity.username}</p>
              {identity.bio && (
                <p className="mt-1 max-w-xl text-base text-home-dark-text">{identity.bio}</p>
              )}
            </div>
          </div>
          {action && (
            <div className="flex items-center gap-3 self-stretch sm:self-auto">{action}</div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-5">
          <a
            href={stats.statsHref.booksRead}
            className="rounded-md border-t-4 border-t-home-blue border border-home-outline bg-white px-4 py-3.5 text-left transition-colors hover:bg-home-blue-soft"
          >
            <span className="block font-home-display text-2xl font-semibold tabular-nums text-home-dark-text">
              {stats.booksRead}
            </span>
            <span className="mt-0.5 block text-xs font-medium text-home-on-blue-soft">
              Books Read
            </span>
          </a>
          <a
            href={stats.statsHref.followers}
            className="rounded-md border-t-4 border-t-home-pink border border-home-outline bg-white px-4 py-3.5 text-left transition-colors hover:bg-home-pink-soft"
          >
            <span className="block font-home-display text-2xl font-semibold tabular-nums text-home-dark-text">
              {stats.followers}
            </span>
            <span className="mt-0.5 block text-xs font-medium text-home-on-pink-soft">
              Followers
            </span>
          </a>
          <a
            href={stats.statsHref.following}
            className="rounded-md border-t-4 border-t-home-orange border border-home-outline bg-white px-4 py-3.5 text-left transition-colors hover:bg-home-orange-soft"
          >
            <span className="block font-home-display text-2xl font-semibold tabular-nums text-home-dark-text">
              {stats.following}
            </span>
            <span className="mt-0.5 block text-xs font-medium text-home-on-orange-soft">
              Following
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
