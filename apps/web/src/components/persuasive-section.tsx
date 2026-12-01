export default function PersuasiveSection() {
  const points = [
    {
      icon: 'star',
      dot: 'bg-home-pink text-home-on-pink-soft',
      title: 'Discover books through reader ratings',
      desc: 'Thoughtful evaluations and nuanced reviews from real readers.',
    },
    {
      icon: 'bookmarks',
      dot: 'bg-home-turquoise text-home-on-turquoise-soft',
      title: 'Find books that match your interests',
      desc: 'Explore curated lists, literary genres, and Google Books archives.',
    },
    {
      icon: 'diversity_3',
      dot: 'bg-home-green text-home-on-green-soft',
      title: 'Connect with people who share your reading passion',
      desc: 'Follow friends, exchange comments, and celebrate reading milestones.',
    },
  ]

  return (
    <section className="border-t border-home-outline bg-home-yellow-soft">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="flex flex-col gap-6 lg:col-span-6">
          <h2 className="font-home-display text-3xl font-bold leading-tight text-home-dark-text md:text-4xl">
            Read more. Discover new perspectives.
          </h2>
          <p className="text-lg text-home-on-yellow-soft">
            Every book becomes richer when shared. Build your personal library, reflect through
            honest reviews, and connect with readers who linger on the same pages.
          </p>

          <ul className="space-y-4 pt-2">
            {points.map((p) => (
              <li key={p.title} className="flex items-start gap-3.5">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${p.dot}`}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {p.icon}
                  </span>
                </span>
                <div>
                  <h3 className="text-base font-semibold text-home-dark-text">{p.title}</h3>
                  <p className="text-sm text-home-on-yellow-soft">{p.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4">
            <a
              href="/books"
              className="inline-flex items-center justify-center gap-2 rounded bg-home-coral px-7 py-3.5 text-sm font-medium text-home-on-coral-soft transition-colors hover:bg-home-orange"
            >
              Start Exploring Books
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          {/* Visual: komposisi buku CSS (tanpa gambar dummy/remote) */}
          <div className="relative overflow-hidden rounded-lg border-2 border-home-orange bg-white p-3 shadow-sm">
            <div className="grid aspect-[4/3] grid-cols-3 items-end gap-2 rounded-md bg-home-purple-soft p-6">
              <div className="h-3/4 rounded bg-home-purple" />
              <div className="h-full rounded bg-home-pink" />
              <div className="h-2/3 rounded bg-home-yellow" />
              <div className="h-full rounded bg-home-turquoise" />
              <div className="h-3/4 rounded bg-home-orange" />
              <div className="h-5/6 rounded bg-home-mint" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
