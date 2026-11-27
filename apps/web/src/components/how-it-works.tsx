const STEPS = [
  { n: '1', title: 'Cari', desc: 'Temukan buku dari Google Books (+ Open Library).', icon: '🔍' },
  { n: '2', title: 'Simpan', desc: 'Tambahkan ke koleksi kamu.', icon: '➕' },
  { n: '3', title: 'Nilai', desc: 'Beri rating + tulis ulasan.', icon: '⭐' },
  { n: '4', title: 'Kelola', desc: 'My Library: Want to Read / Reading / Finished.', icon: '📚' },
] as const

/** "Cara kerja BookRate" — orang langsung tahu alur. */
export default function HowItWorks() {
  return (
    <section className="mb-10" aria-labelledby="how-it-works">
      <h2 id="how-it-works" className="mb-4 text-xl font-bold text-gray-900">
        Cara kerja BookRate
      </h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <li
            key={s.n}
            className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-4"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              {s.icon}
            </span>
            <div>
              <p className="font-semibold text-gray-900">
                {s.n}. {s.title}
              </p>
              <p className="mt-1 text-sm text-gray-500">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
