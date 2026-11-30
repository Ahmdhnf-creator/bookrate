import SearchBar from './search-bar'

export default function HeroSection() {
  return (
    <section
      className="relative overflow-hidden rounded-2xl"
      style={{
        backgroundImage: 'url(/baner%20hero.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* dark overlay for text readability */}
      <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-2xl px-4 py-16 text-center sm:py-24">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Thousands of books are waiting to be discovered.
        </h1>
        <p className="mt-2 text-white/85">Cari, temukan, dan simpan buku dari Google Books.</p>
        <div className="mx-auto mt-6 max-w-2xl">
          <SearchBar />
        </div>
      </div>
    </section>
  )
}
