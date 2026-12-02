import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import BookCard from '../src/components/book-card'

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const novel = read('src/components/novel-series.tsx')
const openCard = read('src/components/open-book-card.tsx')
const bookCard = read('src/components/book-card.tsx')

test('Novel Series: no static bumi series.png; per-category real OpenBookCard', () => {
  expect(novel).not.toContain('/bumi series.png')
  expect(novel).not.toContain('/bumi%20series.png')
  expect(novel).not.toContain('<img')
  expect(novel).not.toContain('biome-ignore lint/performance/noImgElement')
  expect(novel).toContain('searchBooksServer')
  expect(novel).toContain('info.query')
  expect(novel).toContain('info.title')
  expect(novel).toContain('OpenBookCard')
  expect(novel).toContain('coverFit="contain"')
})

test('Novel Series: per-tab ?series= keys retained + honest empty', () => {
  expect(novel).toContain('`?series=${tab.key}`')
  expect(novel).toContain("keyParam && keyParam in SERIES ? keyParam : 'bumi'")
  for (const k of ['bumi', 'harry-potter', 'percy-jackson', 'hunger-games'])
    expect(novel).toContain(`'${k}'`)
  expect(novel).toContain('Belum ada buku untuk seri ini.')
  expect(novel).toContain('books = []')
})

test('Novel Series tabs: Next Link no full reload + no scroll reset', () => {
  expect(novel).toContain("from 'next/link'")
  expect(novel).toContain('<Link')
  expect(novel).toContain('scroll={false}')
  expect(novel).toContain('role="tab"')
  expect(novel).toContain('aria-selected={tab.key === key}')
  expect(novel).toContain('`?series=${tab.key}`')
  expect(novel).not.toMatch(/<a\s+key=\{tab.key\}\s+href=\{`\?series=/)
})

test('OpenBookCard: coverFit default cover + passed to BookCard; openBook unchanged', () => {
  expect(openCard).toContain("coverFit = 'cover'")
  expect(openCard).toContain('coverFit')
  expect(openCard).toContain('openBook(candidate)')
})

test('BookCard source: optional coverFit + object-contain + object-cover default', () => {
  expect(bookCard).toContain("coverFit?: 'cover' | 'contain'")
  expect(bookCard).toContain('object-contain')
  expect(bookCard).toContain('object-cover')
})

test('BookCard SSR: contain only when requested; no-crop full cover', () => {
  const base = {
    title: 'Bumi',
    authors: ['Tere Liye'],
    cover_url: 'https://covers.openlibrary.org/b/id/1-M.jpg',
  }
  const contain = renderToStaticMarkup(
    createElement(BookCard, { book: { ...base, coverFit: 'contain' } }),
  )
  const cover = renderToStaticMarkup(createElement(BookCard, { book: base }))
  expect(contain).toContain('object-contain')
  expect(cover).toContain('object-cover')
})

test('legacy BumiSeries + asset untouched', () => {
  expect(read('src/components/bumi-series.tsx')).toContain('bumi%20series.png')
  expect(existsSync(new URL('../public/bumi series.png', import.meta.url))).toBe(true)
})
