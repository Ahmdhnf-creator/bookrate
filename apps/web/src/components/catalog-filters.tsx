const FILTERS = [
  { href: '/books?sort=popular', label: 'Most Popular' },
  { href: '/books?sort=evaluated', label: 'Last Evaluated' },
  { href: '/books/lists', label: 'Book Lists' },
]

export default function CatalogFilters({ current }: { current?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {FILTERS.map((f, i) => {
        const active =
          (i === 0 && current === 'popular') ||
          (i === 1 && current === 'evaluated') ||
          (i === 2 && current === 'lists')
        return (
          <a
            key={f.href}
            href={f.href}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
              active
                ? 'bg-home-blue text-home-on-secondary'
                : i === 1
                  ? 'bg-home-orange text-home-on-orange-soft hover:opacity-90'
                  : i === 2
                    ? 'bg-home-pink text-home-on-pink-soft hover:opacity-90'
                    : 'bg-home-surface-container-low text-home-dark-text hover:bg-home-surface-container'
            }`}
          >
            {f.label}
          </a>
        )
      })}
    </div>
  )
}
