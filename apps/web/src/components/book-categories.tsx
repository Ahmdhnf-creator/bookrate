const CATEGORIES = [
  {
    label: 'Fantasy',
    q: 'fantasy',
    icon: 'auto_awesome',
    cls: 'bg-home-purple text-white',
    dot: 'bg-home-lavender',
  },
  {
    label: 'Romance',
    q: 'romance',
    icon: 'favorite',
    cls: 'bg-home-pink text-home-on-pink-soft',
    dot: 'bg-home-red',
  },
  {
    label: 'Mystery',
    q: 'mystery',
    icon: 'search',
    cls: 'bg-home-blue text-home-on-secondary',
    dot: 'bg-home-deep-sapphire',
  },
  {
    label: 'Science Fiction',
    q: 'science fiction',
    icon: 'rocket_launch',
    cls: 'bg-home-turquoise text-home-on-turquoise-soft',
    dot: 'bg-home-deep-navy',
  },
  {
    label: 'Adventure',
    q: 'adventure',
    icon: 'explore',
    cls: 'bg-home-orange text-home-on-orange-soft',
    dot: 'bg-home-yellow',
  },
  {
    label: 'Self Development',
    q: 'self development',
    icon: 'self_improvement',
    cls: 'bg-home-mint text-home-on-mint-soft',
    dot: 'bg-home-green',
  },
  {
    label: 'History',
    q: 'history',
    icon: 'history_edu',
    cls: 'bg-home-coral text-home-on-coral-soft',
    dot: 'bg-home-yellow',
  },
  {
    label: 'Explore All',
    q: '',
    icon: 'collections_bookmark',
    cls: 'bg-home-yellow text-home-on-accent',
    dot: 'bg-home-deep-navy',
  },
]

export default function BookCategories() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-home-display text-2xl font-semibold text-home-dark-text md:text-3xl">
            Book Categories
          </h2>
          <p className="mt-1 text-base text-home-secondary-text">
            Every genre has its own vibrant world—jump into what calls to you.
          </p>
        </div>
        <a
          href="/books/categories"
          className="inline-flex items-center gap-1 text-sm font-medium text-home-on-purple-soft hover:underline"
        >
          All Categories
          <span className="material-symbols-outlined text-sm" aria-hidden="true">
            arrow_forward
          </span>
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <a
            key={c.label}
            href={c.q ? `/books?q=${encodeURIComponent(c.q)}` : '/books'}
            className={`flex flex-col gap-2.5 rounded-md p-5 shadow-sm transition-transform duration-150 hover:-translate-y-0.5 ${c.cls}`}
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${c.dot}`}>
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {c.icon}
              </span>
            </span>
            <h3 className="font-home-display text-lg font-semibold">{c.label}</h3>
            <p className="text-sm opacity-90">
              {c.q ? `Jelajahi ${c.label.toLowerCase()}` : 'Browse catalog →'}
            </p>
          </a>
        ))}
      </div>
    </section>
  )
}
