export default function CatalogHeader() {
  return (
    <section className="border-b border-home-outline bg-gradient-to-r from-home-coral-soft via-home-yellow-soft to-home-pink-soft">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end lg:px-8">
        <div>
          <h1 className="font-home-display text-3xl font-bold text-home-dark-text md:text-4xl">
            Book Catalog
          </h1>
          <p className="mt-2 text-lg text-home-secondary-text">
            Discover books and explore your collection.
          </p>
        </div>
        <a
          href="/books/new"
          className="inline-flex items-center justify-center gap-2 self-start rounded bg-home-turquoise px-6 py-3 text-sm font-medium text-home-on-turquoise-soft transition-colors hover:bg-home-mint md:self-auto"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            add
          </span>
          Add Book
        </a>
      </div>
    </section>
  )
}
