const year = new Date().getFullYear()

const EXPLORE = [
  { label: 'Most Popular', href: '/books?sort=popular' },
  { label: 'Recommended Books', href: '/books' },
  { label: 'Recently Evaluated', href: '/books?sort=evaluated' },
  { label: 'Book Lists', href: '/books/lists' },
]

const COMMUNITY = [
  { label: 'Discover Readers', href: '/users' },
  { label: 'Reading Community', href: '/friends' },
]

const SUPPORT = [
  { label: 'Help Center', href: '/help' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export default function Footer() {
  return (
    <footer className="border-t border-home-sapphire-container bg-home-deep-navy text-home-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-home-cream/15 pb-12 md:grid-cols-12">
          {/* Brand */}
          <div className="flex flex-col gap-3 md:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-home-pink via-home-orange to-home-yellow text-home-deep-navy">
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  menu_book
                </span>
              </span>
              <span className="font-home-display text-lg font-semibold">Readora</span>
            </div>
            <p className="max-w-xs text-base text-home-cream/80">
              Track, rate, and share your books.
            </p>
          </div>

          {/* Explore */}
          <nav className="flex flex-col gap-3 md:col-span-2" aria-label="Explore">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-home-yellow">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-home-cream/80">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-home-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Community */}
          <nav className="flex flex-col gap-3 md:col-span-3" aria-label="Community">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-home-turquoise">
              Community
            </h3>
            <ul className="space-y-2 text-sm text-home-cream/80">
              {COMMUNITY.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-home-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support */}
          <nav className="flex flex-col gap-3 md:col-span-3" aria-label="Support">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-home-pink">
              Support
            </h3>
            <ul className="space-y-2 text-sm text-home-cream/80">
              {SUPPORT.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-home-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-4 pt-8 text-sm text-home-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Readora. All rights reserved.</p>
          <p>A joyful, full-color home for readers.</p>
        </div>
      </div>
    </footer>
  )
}
