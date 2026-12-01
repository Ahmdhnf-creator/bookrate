const TABS = [
  {
    key: 'dibaca',
    label: 'Buku Dibaca',
    icon: 'menu_book',
    color: 'blue',
    tint: 'blue-soft',
    text: 'on-secondary',
  },
  {
    key: 'booklist',
    label: 'Book List',
    icon: 'bookmark_add',
    color: 'coral',
    tint: 'coral-soft',
    text: 'on-coral-soft',
  },
  {
    key: 'ulasan',
    label: 'Ulasan',
    icon: 'rate_review',
    color: 'yellow',
    tint: 'yellow-soft',
    text: 'on-accent',
  },
  {
    key: 'favorit',
    label: 'Favorit',
    icon: 'favorite',
    color: 'pink',
    tint: 'pink-soft',
    text: 'on-pink-soft',
  },
  {
    key: 'komentar',
    label: 'Komentar',
    icon: 'chat_bubble',
    color: 'turquoise',
    tint: 'turquoise-soft',
    text: 'on-turquoise-soft',
  },
]

export default function ProfileTabs({
  base,
  current,
  count = 5,
}: {
  base: string
  current: string
  count?: number
}) {
  const tabs = TABS.slice(0, count)
  return (
    <section className="sticky top-16 z-30 border-b border-home-outline bg-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Profile sections"
          className="grid items-center"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {tabs.map((t) => {
            const active = current === t.key
            return (
              <a
                key={t.key}
                href={`${base}?section=${t.key}`}
                aria-label={t.label}
                aria-current={active ? 'page' : undefined}
                title={t.label}
                className={`group relative flex items-center justify-center py-4 ${active ? `text-home-${t.text}` : 'text-home-secondary-text'}`}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    active
                      ? `bg-home-${t.color} shadow-sm`
                      : 'bg-transparent group-hover:bg-home-' + t.tint
                  }`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    {t.icon}
                  </span>
                </span>
                <span
                  className={`absolute inset-x-4 bottom-0 h-1 rounded-t-full bg-home-${t.color} ${active ? '' : 'opacity-0'}`}
                />
              </a>
            )
          })}
        </nav>
      </div>
    </section>
  )
}
