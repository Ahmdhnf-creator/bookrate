// F. Persuasive Section — mengisi area kosong setelah Featured Book Series.
// Modern editorial elegan, kalem. Social reading, BUKAN template SaaS.
// Tidak ada backend/DB; tidak ada aset baru; visual pendukung = komposisi CSS.
// Copy dari spec (verbatim). CTA ke route nyata /books.
export default function PersuasiveSection() {
  return (
    <section
      aria-labelledby="persuasive-heading"
      className="mt-16 rounded-2xl bg-white px-6 py-12 shadow-sm sm:px-10 sm:py-14"
    >
      <div className="mx-auto grid max-w-4xl items-center gap-10 sm:grid-cols-2">
        {/* Teks */}
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-accent">
            Komunitas pembaca
          </p>
          <h2
            id="persuasive-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            Baca lebih banyak. Temukan perspektif baru.
          </h2>
          <p className="mt-4 text-gray-600">
            Setiap buku memiliki cerita, dan setiap pembaca memiliki perspektif. Temukan bacaan
            berikutnya melalui rating, ulasan, dan rekomendasi dari sesama pecinta buku.
          </p>

          {/* masalah -> solusi (social reading) */}
          <ul className="mt-5 space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-accent" aria-hidden="true">
                ✓
              </span>
              <span>Sulit menemukan buku yang cocok? Lihat rating &amp; ulasan pembaca lain.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-accent" aria-hidden="true">
                ✓
              </span>
              <span>
                Bingung buku mana yang layak dibaca? Rekomendasi dari pembaca reputasi baik.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-accent" aria-hidden="true">
                ✓
              </span>
              <span>
                Temukan teman membaca dengan selera yang sama; bagikan pengalaman + rating.
              </span>
            </li>
          </ul>

          <a
            href="/books"
            className="mt-7 inline-block rounded-2xl bg-accent px-5 py-3 text-sm font-medium text-white hover:bg-accent/90"
          >
            Mulai Jelajahi Buku
          </a>
        </div>

        {/* Visual pendukung CSS-only (tidak ada aset baru; bukan pengganti Bumi) */}
        <div className="relative mx-auto h-44 w-44 sm:h-56 sm:w-56" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 h-40 w-28 -translate-x-1/2 -translate-y-1/2 rotate-[-6deg] rounded-2xl bg-[color:var(--color-border,#e7e3dd)] shadow-sm" />
          <div className="absolute left-1/2 top-1/2 h-40 w-28 -translate-x-1/2 -translate-y-1/2 rotate-[4deg] rounded-2xl bg-accent/80 shadow-sm" />
          <div className="absolute left-1/2 top-1/2 h-40 w-28 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-md">
            <div className="m-3 h-3 w-3 rounded-full bg-accent" />
            <div className="mx-3 mt-3 h-1.5 w-16 rounded bg-gray-200" />
            <div className="mx-3 mt-2 h-1.5 w-20 rounded bg-gray-200" />
            <div className="mx-3 mt-2 h-1.5 w-12 rounded bg-gray-200" />
            <div className="absolute bottom-3 right-3 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-white">
              ★ 4.8
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
