'use client'

import { useState, useTransition } from 'react'
import { updateProgress } from '../../app/books/[id]/review-actions'

export default function ProgressControl({ bookId, initial }: { bookId: string; initial: number }) {
  const [page, setPage] = useState(initial)
  const [msg, setMsg] = useState<string | null>(null)
  const [pending, start] = useTransition()

  return (
    <form
      className="flex flex-wrap items-center gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const r = await updateProgress(bookId, page)
          setMsg(r.status === 'saved' ? `Tersimpan: halaman ${page}` : 'Gagal menyimpan progres.')
        })
      }}
    >
      <label className="flex items-center gap-2 text-sm text-home-secondary-text">
        Halaman dibaca
        <input
          type="number"
          min={0}
          max={100000}
          value={page}
          onChange={(e) => setPage(Number(e.target.value))}
          className="w-24 rounded border border-home-outline bg-white px-3 py-1.5 text-sm tabular-nums text-home-dark-text focus:border-home-orange"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-home-blue px-4 py-1.5 text-sm font-medium text-home-on-secondary hover:bg-home-turquoise"
      >
        Simpan Progres
      </button>
      {msg && <span className="text-xs text-home-secondary-text">{msg}</span>}
    </form>
  )
}
