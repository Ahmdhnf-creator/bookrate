'use client'

import type { UserContext } from '@bookrate/db'
import { useEffect, useRef, useState } from 'react'
import { type BookCandidate, searchBooks } from '../../../src/lib/book-search'
import { type CreateBookStatus, createBookFromCandidate } from './actions'

const STATUS_TEXT: Record<CreateBookStatus, string> = {
  saved: 'Buku tersimpan.',
  duplicate: 'Buku sudah ada di koleksi.',
  invalid: 'Kandidat tidak valid (butuh ISBN/ID).',
  unauthenticated: 'Silakan login kembali.',
}

export default function BookSearch({ claims }: { claims: UserContext }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<BookCandidate[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounce 400ms; batalkan request lama.
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    timer.current = setTimeout(() => {
      searchBooks(query.trim())
        .then((r) => setResults(r))
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 400)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [query])

  async function save(candidate: BookCandidate) {
    setSaving(candidate.google_books_id ?? candidate.openlibrary_id ?? candidate.isbn13 ?? null)
    setMessage(null)
    try {
      const r = await createBookFromCandidate(candidate, claims)
      setMessage(STATUS_TEXT[r.status])
    } catch {
      setMessage('Gagal menyimpan. Coba lagi.')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="q" className="text-sm font-medium text-gray-700">
          Cari buku (Google Books)
        </label>
        <input
          id="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Judul, penulis, atau ISBN…"
          className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <p className="text-sm text-gray-500">Mencari…</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}

      <ul className="flex flex-col gap-2">
        {results.map((c) => {
          const key = c.google_books_id ?? c.openlibrary_id ?? c.isbn13 ?? c.isbn10 ?? c.title
          const busy = saving === (c.google_books_id ?? c.openlibrary_id ?? c.isbn13 ?? null)
          return (
            <li
              key={key}
              className="flex items-center justify-between gap-3 rounded border border-gray-200 bg-gray-50 p-3"
            >
              <div className="min-w-0">
                <span className="block truncate font-medium">{c.title}</span>
                <span className="block truncate text-sm text-gray-500">
                  {c.authors.join(', ') || 'Penulis tidak diketahui'}
                  {c.published_date ? ` · ${c.published_date}` : ''}
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => save(c)}
                className="shrink-0 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? 'Menyimpan…' : 'Simpan'}
              </button>
            </li>
          )
        })}
      </ul>

      {!loading && query.trim() && results.length === 0 && (
        <p className="text-sm text-gray-500">Tidak ada hasil.</p>
      )}
    </div>
  )
}
