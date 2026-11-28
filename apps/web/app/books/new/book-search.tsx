'use client'

import type { UserContext } from '@bookrate/db'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { BookCandidate } from '../../../src/lib/book-search'
import { type CreateBookStatus, createBookFromCandidate } from './actions'
import { searchBooksServer } from './search'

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

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    timer.current = setTimeout(() => {
      searchBooksServer(query.trim())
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
    <div className="space-y-5">
      <div>
        <label htmlFor="q" className="block text-sm font-medium text-gray-700">
          Cari buku (Google Books / Open Library)
        </label>
        <input
          id="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Judul, penulis, atau ISBN…"
          className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
        />
      </div>

      {loading && <p className="text-sm text-gray-500 animate-pulse">Mencari…</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}

      <div className="space-y-2">
        {results.map((c) => {
          const key = c.google_books_id ?? c.openlibrary_id ?? c.isbn13 ?? c.isbn10 ?? c.title
          const busy = saving === (c.google_books_id ?? c.openlibrary_id ?? c.isbn13 ?? null)
          return (
            <div
              key={key}
              className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 hover:bg-gray-50 transition"
            >
              {c.cover_url && (
                <Image
                  src={c.cover_url}
                  alt={c.title}
                  width={48}
                  height={72}
                  className="flex-shrink-0 rounded object-cover shadow-sm"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{c.title}</p>
                <p className="text-sm text-gray-500 truncate">
                  {c.authors.join(', ') || 'Penulis tidak diketahui'}
                  {c.published_date ? ` · ${c.published_date}` : ''}
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {c.categories.slice(0, 3).map((cat) => (
                    <span
                      key={cat}
                      className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => save(c)}
                className="flex-shrink-0 rounded-2xl bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-50 transition"
              >
                {busy ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          )
        })}
      </div>

      {!loading && query.trim() && results.length === 0 && (
        <p className="text-center text-sm text-gray-500 py-4">Tidak ada hasil untuk "{query}".</p>
      )}
    </div>
  )
}
