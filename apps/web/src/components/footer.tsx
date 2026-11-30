// Footer homepage — hanya link ke route yang BENAR-BENAR ada. Tidak ada link
// placeholder, tidak ada social tanpa URL nyata, tidak ada aset baru.
// (Lihat docs/superpowers/plans/2026-11-30-homepage-layout-refinement-persuasive-footer.md.)
export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-16 border-t border-[color:var(--color-border,#e7e3dd)] pt-10 text-sm text-gray-500">
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        {/* Kolom 1 — Brand */}
        <div className="col-span-2 sm:col-span-1">
          <p className="text-base font-bold tracking-tight text-gray-900">readora</p>
          <p className="mt-2 max-w-xs text-gray-500">Track, rate, and share your books.</p>
        </div>

        {/* Kolom 2 — Explore (route nyata) */}
        <nav aria-label="Explore">
          <h3 className="mb-3 font-semibold text-gray-900">Explore</h3>
          <ul className="space-y-2">
            <li>
              <a href="/books?sort=popular" className="hover:text-accent hover:underline">
                Most Popular
              </a>
            </li>
            <li>
              <a href="/books" className="hover:text-accent hover:underline">
                Recommended Books
              </a>
            </li>
            <li>
              <a href="/books?sort=evaluated" className="hover:text-accent hover:underline">
                Recently Evaluated
              </a>
            </li>
            <li>
              <a href="/books/lists" className="hover:text-accent hover:underline">
                Book Lists
              </a>
            </li>
          </ul>
        </nav>

        {/* Kolom 3 — Community (route nyata) */}
        <nav aria-label="Community">
          <h3 className="mb-3 font-semibold text-gray-900">Community</h3>
          <ul className="space-y-2">
            <li>
              <a href="/users" className="hover:text-accent hover:underline">
                Discover Readers
              </a>
            </li>
            <li>
              <a href="/friends" className="hover:text-accent hover:underline">
                Reading Community
              </a>
            </li>
          </ul>
        </nav>

        {/* Kolom 4 — Support (halaman placeholder; konten nanti diisi) */}
        <nav aria-label="Support">
          <h3 className="mb-3 font-semibold text-gray-900">Support</h3>
          <ul className="space-y-2">
            <li>
              <a href="/help" className="hover:text-accent hover:underline">
                Help Center
              </a>
            </li>
            <li>
              <a href="/contact" className="hover:text-accent hover:underline">
                Contact
              </a>
            </li>
            <li>
              <a href="/privacy" className="hover:text-accent hover:underline">
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/terms" className="hover:text-accent hover:underline">
                Terms of Service
              </a>
            </li>
            <li>
              <a href="/about" className="hover:text-accent hover:underline">
                About Us
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Bagian paling bawah — copyright + nama + tahun dinamis */}
      <div className="mt-10 border-t border-[color:var(--color-border,#e7e3dd)] pt-4 text-xs text-gray-400">
        © {year} readora
      </div>
    </footer>
  )
}
