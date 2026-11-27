import { signOut } from './nav-actions'
import NavLink from './nav-link'

const LINKS = [
  { href: '/books', label: 'Daftar Buku' },
  { href: '/books/new', label: 'Tambah' },
  { href: '/books/library', label: 'My Library' },
  { href: '/books/lists', label: 'Book Lists' },
  { href: '/books/categories', label: 'Kategori' },
  { href: '/books/goals', label: 'Goal' },
  { href: '/books/quotes', label: 'Kutipan' },
]

export default function NavBar() {
  return (
    <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <a href="/" className="text-lg font-bold tracking-tight text-gray-900">
          BookRate
        </a>
        <div className="flex flex-wrap items-center gap-1">
          {LINKS.map((l) => (
            <NavLink key={l.href} href={l.href}>
              {l.label}
            </NavLink>
          ))}
          <form action={signOut} className="ml-2">
            <button
              type="submit"
              className="rounded px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-red-600"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
