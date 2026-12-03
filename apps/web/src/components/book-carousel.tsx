'use client'

import { type ReactNode, useRef } from 'react'

export default function BookCarousel({
  title,
  subtitle,
  href,
  children,
}: {
  title: string
  subtitle?: string
  href?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-home-display text-2xl font-semibold text-home-dark-text md:text-3xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-base text-home-secondary-text">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label={`Sebelumnya ${title}`}
              onClick={() => scroll(-1)}
              className="inline-flex w-10 h-10 rounded-full items-center justify-center border border-home-outline bg-white text-home-dark-text hover:bg-home-yellow-soft"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              aria-label={`Berikutnya ${title}`}
              onClick={() => scroll(1)}
              className="inline-flex w-10 h-10 rounded-full items-center justify-center border border-home-outline bg-white text-home-dark-text hover:bg-home-yellow-soft"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
          {href && (
            <a
              href={href}
              className="inline-flex items-center gap-1 text-sm font-medium text-home-deep-sapphire hover:underline"
            >
              See All
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          )}
        </div>
      </div>
      <div
        ref={ref}
        className="no-scrollbar grid snap-x snap-mandatory gap-6 overflow-x-auto pb-2 grid-flow-col grid-rows-2 auto-cols-[14rem] sm:auto-cols-[15rem]"
      >
        {children}
      </div>
    </section>
  )
}
