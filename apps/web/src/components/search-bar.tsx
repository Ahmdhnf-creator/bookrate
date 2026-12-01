'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SearchBar({
  defaultValue = '',
  placeholder = 'Cari judul, penulis, atau ISBN…',
  tone = 'yellow',
}: {
  defaultValue?: string
  placeholder?: string
  tone?: 'yellow' | 'blue'
}) {
  const [q, setQ] = useState(defaultValue)
  const router = useRouter()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        router.push(`/books?q=${encodeURIComponent(q.trim())}`)
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <div className="relative flex flex-1 items-center">
        <span
          className="material-symbols-outlined pointer-events-none absolute left-4 text-lg text-home-secondary-text"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label="Cari buku"
          className="w-full rounded border border-home-outline-variant bg-white py-3.5 pl-12 pr-4 text-base text-home-dark-text placeholder:text-home-secondary-text focus:border-home-yellow focus:ring-2 focus:ring-home-yellow"
        />
      </div>
      <button
        type="submit"
        className={`inline-flex items-center justify-center gap-2 rounded px-7 py-3.5 text-sm font-medium transition-colors ${tone === 'blue' ? 'bg-home-blue text-home-on-secondary hover:bg-home-turquoise' : 'bg-home-yellow text-home-on-accent hover:bg-home-orange hover:text-home-on-orange-soft'}`}
      >
        Search Books
      </button>
    </form>
  )
}
