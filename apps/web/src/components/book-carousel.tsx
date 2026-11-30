'use client'

import { type ReactNode, useRef } from 'react'

export default function BookCarousel({
  title,
  href,
  children,
}: {
  title: string
  href?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 360, behavior: 'smooth' })

  return (
    <section className="mb-10 rounded-2xl bg-white px-4 py-5 shadow-sm sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        {href && (
          <a href={href} className="text-sm font-medium text-accent hover:underline">
            Lihat semua
          </a>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          aria-label={`Geser ${title} ke kiri`}
          onClick={() => scroll(-1)}
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 px-2 py-1 text-gray-600 shadow hover:text-accent"
        >
          ‹
        </button>
        <div ref={ref} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2">
          {children}
        </div>
        <button
          type="button"
          aria-label={`Geser ${title} ke kanan`}
          onClick={() => scroll(1)}
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 px-2 py-1 text-gray-600 shadow hover:text-accent"
        >
          ›
        </button>
      </div>
    </section>
  )
}
