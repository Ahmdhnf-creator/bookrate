const TABS = [
  {
    key: 'dibaca',
    label: 'Buku Dibaca',
    icon: 'menu_book',
    activeText: 'text-home-on-secondary',
    activeCircle: 'bg-home-blue text-home-on-secondary shadow-sm',
    hoverCircle: 'group-hover:bg-home-blue-soft',
    indicator: 'bg-home-blue',
  },
  {
    key: 'booklist',
    label: 'Book List',
    icon: 'bookmark_add',
    activeText: 'text-home-on-coral-soft',
    activeCircle: 'bg-home-coral text-home-on-coral-soft shadow-sm',
    hoverCircle: 'group-hover:bg-home-coral-soft',
    indicator: 'bg-home-coral',
  },
  {
    key: 'ulasan',
    label: 'Ulasan',
    icon: 'rate_review',
    activeText: 'text-home-on-accent',
    activeCircle: 'bg-home-yellow text-home-on-accent shadow-sm',
    hoverCircle: 'group-hover:bg-home-yellow-soft',
    indicator: 'bg-home-yellow',
  },
  {
    key: 'favorit',
    label: 'Favorit',
    icon: 'favorite',
    activeText: 'text-home-on-pink-soft',
    activeCircle: 'bg-home-pink text-home-on-pink-soft shadow-sm',
    hoverCircle: 'group-hover:bg-home-pink-soft',
    indicator: 'bg-home-pink',
  },
  {
    key: 'komentar',
    label: 'Komentar',
    icon: 'chat_bubble',
    activeText: 'text-home-on-turquoise-soft',
    activeCircle: 'bg-home-turquoise text-home-on-turquoise-soft shadow-sm',
    hoverCircle: 'group-hover:bg-home-turquoise-soft',
    indicator: 'bg-home-turquoise',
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
                className={`group relative flex items-center justify-center py-4 ${active ? t.activeText : 'text-home-secondary-text'}`}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? t.activeCircle : `bg-transparent ${t.hoverCircle}`
                  }`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    {t.icon}
                  </span>
                </span>
                <span
                  className={`absolute inset-x-4 bottom-0 h-1 rounded-t-full ${t.indicator} ${active ? '' : 'opacity-0'}`}
                />
              </a>
            )
          })}
        </nav>
      </div>
    </section>
  )
}
