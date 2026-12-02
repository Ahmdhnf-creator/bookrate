import Link from 'next/link'
import { searchBooksServer } from '../../app/books/new/search'
import type { BookCandidate } from '../../src/lib/book-search'
import OpenBookCard from './open-book-card'

const SERIES: Record<string, { title: string; author: string; desc: string; query: string }> = {
  bumi: {
    title: 'Bumi Series',
    author: 'by Tere Liye · 15 Books',
    desc: 'Follow Raib, Seli, and Ali as they journey across parallel clans—from the Moon to the Sun and Stars—uncovering ancient friendships and extraordinary powers.',
    query: 'Tere Liye Bumi Series',
  },
  'harry-potter': {
    title: 'Harry Potter',
    author: 'by J.K. Rowling · 7 Books',
    desc: 'Step through Platform 9¾ into Hogwarts School of Witchcraft and Wizardry, where friendship, courage, and ancient magic shape a timeless coming-of-age saga.',
    query: 'Harry Potter J.K. Rowling',
  },
  'percy-jackson': {
    title: 'Percy Jackson & the Olympians',
    author: 'by Rick Riordan · 5 Books',
    desc: 'Modern-day demigods embark on perilous quests across myth and reality to prevent an ancient war among the Greek gods.',
    query: 'Percy Jackson Rick Riordan',
  },
  'hunger-games': {
    title: 'The Hunger Games',
    author: 'by Suzanne Collins · 4 Books',
    desc: 'In the dystopian nation of Panem, Katniss Everdeen sparks a reluctant rebellion that challenges spectacle, survival, and conscience.',
    query: 'The Hunger Games Suzanne Collins',
  },
}

const BUMI_COVERBOOKS: BookCandidate[] = [
  {
    source: 'openlibrary',
    title: 'Bumi',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Poster%20Mistik%20BUMI%20Hijau%20Emas.png',
    categories: [],
  },
  {
    source: 'openlibrary',
    title: 'Bulan',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Sampul%20Bulan%20di%20Hutan%20Ajaib.png',
    categories: [],
  },
  {
    source: 'openlibrary',
    title: 'Matahari',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Poster%20Mitos%20Matahari%20dan%20Naga.png',
    categories: [],
  },
  {
    source: 'openlibrary',
    title: 'Bintang',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Poster%20Fantasi%20Bintang%20Tere%20Liye.png',
    categories: [],
  },
  {
    source: 'openlibrary',
    title: 'Ceros dan Bajozar',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Sampul%20Ceros%20dan%20Bajozar%20Bernuansa%20Musim%20Dingin.png',
    categories: [],
  },
  {
    source: 'openlibrary',
    title: 'Selena',
    authors: ['Tere Liye'],
    cover_url: '/coverbook/Poster%20Fantasi%20Teal%20Selena.png',
    categories: [],
  },
]

function normTitle(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim()
}

async function bumiCoverbooks(): Promise<BookCandidate[]> {
  return Promise.all(
    BUMI_COVERBOOKS.map(async (book) => {
      const matches = await searchBooksServer(`${book.title} Tere Liye`).catch(() => [])
      const key = normTitle(book.title)
      const found = matches.find((m) => normTitle(m.title).includes(key))
      return {
        ...book,
        ...(found
          ? {
              openlibrary_id: found.openlibrary_id ?? book.openlibrary_id,
              isbn10: found.isbn10 ?? book.isbn10,
              isbn13: found.isbn13 ?? book.isbn13,
              description: found.description ?? book.description,
              publisher: found.publisher ?? book.publisher,
              published_date: found.published_date ?? book.published_date,
              categories: found.categories.length > 0 ? found.categories : book.categories,
            }
          : {}),
        source: 'openlibrary' as const,
        title: book.title,
        authors: ['Tere Liye'],
        cover_url: book.cover_url,
      }
    }),
  )
}

const TABS = [
  { key: 'bumi', label: 'Bumi Series — Tere Liye' },
  { key: 'harry-potter', label: 'Harry Potter — J.K. Rowling' },
  { key: 'percy-jackson', label: 'Percy Jackson — Rick Riordan' },
  { key: 'hunger-games', label: 'The Hunger Games — Suzanne Collins' },
]

export default async function NovelSeries({
  searchParams,
}: {
  searchParams: Promise<{ series?: string }>
}) {
  const { series: keyParam } = await searchParams
  const key: string = keyParam && keyParam in SERIES ? keyParam : 'bumi'
  const info: { title: string; author: string; desc: string; query: string } = SERIES[key] ?? {
    title: 'Bumi Series',
    author: 'by Tere Liye · 15 Books',
    desc: 'Follow Raib, Seli, and Ali across parallel clans.',
    query: 'Tere Liye Bumi Series',
  }

  let books: Awaited<ReturnType<typeof searchBooksServer>> = []
  if (key === 'bumi') {
    books = await bumiCoverbooks()
  } else {
    try {
      books = (await searchBooksServer(info.query)).slice(0, 10)
      if (books.length === 0) books = (await searchBooksServer(info.title)).slice(0, 10)
    } catch {
      books = []
    }
  }

  return (
    <section className="bg-home-deep-sapphire py-20 text-home-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-medium uppercase tracking-widest text-home-yellow">
              Curated Collections
            </span>
            <h2 className="mt-2 font-home-display text-3xl font-bold md:text-4xl">Novel Series</h2>
            <p className="mt-2 max-w-prose text-base text-home-cream/85">
              Step inside multi-volume worlds across fantasy, adventure, and literary sagas.
            </p>
          </div>
          <a
            href="/books/lists"
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-home-turquoise hover:underline md:self-auto"
          >
            Explore All Series
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              arrow_forward
            </span>
          </a>
        </div>

        <div
          className="mb-10 flex flex-wrap items-center gap-3"
          role="tablist"
          aria-label="Featured novel series"
        >
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`?series=${tab.key}`}
              scroll={false}
              role="tab"
              aria-selected={tab.key === key}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                tab.key === key
                  ? 'bg-home-yellow text-home-on-accent'
                  : 'bg-home-sapphire-container text-home-cream hover:bg-home-blue hover:text-home-on-secondary'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div>
              <h3 className="font-home-display text-xl font-semibold">{info.title}</h3>
              <p className="mt-1 text-sm font-medium text-home-yellow">{info.author}</p>
              <p className="mt-3 max-w-prose text-base text-home-cream/85">{info.desc}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
              {books.length === 0 ? (
                <p className="text-home-cream/80">Belum ada buku untuk seri ini.</p>
              ) : (
                books.map((b, i) => (
                  <div key={b.openlibrary_id ?? i} className="w-40 shrink-0 sm:w-44">
                    <OpenBookCard candidate={b} coverFit="contain" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
