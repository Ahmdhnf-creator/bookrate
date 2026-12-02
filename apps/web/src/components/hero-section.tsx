import SearchBar from './search-bar'

const CHIPS = [
  { label: 'Fantasy', query: 'fantasy', cls: 'bg-home-purple text-white' },
  { label: 'Romance', query: 'romance', cls: 'bg-home-pink text-home-on-pink-soft' },
  { label: 'Mystery', query: 'mystery', cls: 'bg-home-blue text-home-on-secondary' },
  { label: 'Adventure', query: 'adventure', cls: 'bg-home-orange text-home-on-orange-soft' },
  {
    label: 'Self Development',
    query: 'self development',
    cls: 'bg-home-mint text-home-on-mint-soft',
  },
]

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-home-deep-navy">
      {/* background image + gradient overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-home-deep-navy/85 via-home-deep-sapphire/75 to-home-deep-navy/70"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex max-w-3xl flex-col gap-6">
          <h1 className="font-home-display text-4xl font-bold leading-tight text-white md:text-6xl md:leading-tight md:tracking-[-0.5px]">
            Thousands of books are waiting to be discovered.
          </h1>
          <p className="max-w-prose text-lg text-home-cream/90">
            Cari, temukan, dan simpan buku dari Open Library.
          </p>

          <div className="mt-2 max-w-2xl">
            <SearchBar />
          </div>

          {/* Genre chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {CHIPS.map((chip) => (
              <a
                key={chip.label}
                href={`/books?q=${encodeURIComponent(chip.query)}`}
                className={`rounded-full px-3.5 py-1 text-xs font-medium hover:opacity-90 ${chip.cls}`}
              >
                {chip.label}
              </a>
            ))}
          </div>

          {/* Login reminder */}
          <div className="mt-1 inline-flex max-w-2xl flex-wrap items-center gap-3 self-start rounded border border-home-turquoise/45 bg-home-deep-navy/90 px-4 py-2.5">
            <span
              className="material-symbols-outlined text-lg text-home-turquoise"
              aria-hidden="true"
            >
              auto_stories
            </span>
            <p className="text-sm text-home-cream">
              Sign in to save bookshelves, track reading progress, and join reader discussions.
            </p>
            <a href="/login" className="text-sm font-medium text-home-yellow hover:underline">
              Log in
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
