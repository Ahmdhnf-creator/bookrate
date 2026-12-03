import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import BookCarousel from '../src/components/book-carousel'

const src = readFileSync(new URL('../src/components/book-carousel.tsx', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')

test('BookCarousel SSR: two rows + horizontal snap scroll', () => {
  const html = renderToStaticMarkup(
    createElement(BookCarousel, { title: 'Most Popular' }, createElement('div', null, 'book')),
  )
  expect(html).toContain('grid')
  expect(html).toContain('grid-flow-col')
  expect(html).toContain('grid-rows-2')
  expect(html).toContain('auto-cols-[14rem]')
  expect(html).toContain('sm:auto-cols-[15rem]')
  expect(html).toContain('snap-x')
  expect(html).toContain('snap-mandatory')
  expect(html).toContain('overflow-x-auto')
  expect(html).toContain('no-scrollbar')
  expect(html).toContain('gap-6')
  expect(html).not.toContain('flex snap-x')
})

test('scroll buttons retained', () => {
  expect(src).toContain("scrollBy({ left: dir * 320, behavior: 'smooth' })")
  expect(src).toContain('`Sebelumnya ${title}`')
  expect(src).toContain('`Berikutnya ${title}`')
})

test('Most Popular + Last Evaluated unchanged data/cards', () => {
  expect(page).toContain('title="Most Popular"')
  expect(page).toContain('title="Last Evaluated"')
  expect(page).toContain('href="/books?sort=popular"')
  expect(page).toContain('href="/books?sort=evaluated"')
  expect(page).toContain('cards(mostPopular)')
  expect(page).toContain('cards(lastEvaluated)')
  expect(page).toContain('className="w-56 shrink-0 snap-center sm:w-60"')
})
