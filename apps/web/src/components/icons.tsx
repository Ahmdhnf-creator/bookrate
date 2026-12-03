type P = { className?: string; label?: string }

function Base({ className, label, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      className={className ?? 'h-5 w-5'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      {label ? <title>{label}</title> : null}
      {children}
    </svg>
  )
}

/** Ikon lonceng notifikasi (navbar). */
export function IconNotifikasi(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Notifikasi'}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </Base>
  )
}

/** Ikon sesuai kategori. */
export function IconDibaca(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Buku Dibaca'}>
      <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </Base>
  )
}
export function IconBookList(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Book List'}>
      <path d="M4 6h16M4 10h16M4 14h10M4 18h10" />
      <path d="M18 14l2 2 4-4" />
    </Base>
  )
}
export function IconUlasan(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Ulasan'}>
      <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118L2.075 10.1c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </Base>
  )
}
export function IconFavorit(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Favorit'}>
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </Base>
  )
}
export function IconKomentar(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Komentar'}>
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
    </Base>
  )
}
export function IconLainnya(p: P) {
  return (
    <Base {...p} label={p.label ?? 'Lainnya'}>
      <circle cx="5" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
    </Base>
  )
}
