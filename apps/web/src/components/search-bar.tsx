'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function SearchBar({
  defaultValue = '',
  placeholder = 'Cari judul, penulis, atau ISBN…',
}: {
  defaultValue?: string
  placeholder?: string
}) {
  const [q, setQ] = useState(defaultValue)
  const router = useRouter()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        router.push(`/books?q=${encodeURIComponent(q.trim())}`)
      }}
      className="flex w-full gap-2"
    >
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label="Cari buku"
        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
      >
        Search
      </button>
    </form>
  )
}
