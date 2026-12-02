import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'

const novel = readFileSync(new URL('../src/components/novel-series.tsx', import.meta.url), 'utf8')
const open = readFileSync(new URL('../app/books/open.ts', import.meta.url), 'utf8')
const card = readFileSync(new URL('../src/components/book-card.tsx', import.meta.url), 'utf8')
const openCard = readFileSync(
  new URL('../src/components/open-book-card.tsx', import.meta.url),
  'utf8',
)
const block = novel.match(/const BUMI_COVERBOOKS[\s\S]*?\n\]/)?.[0] ?? ''

const COVERS = [
  ['Bumi', 'Poster Mistik BUMI Hijau Emas.png'],
  ['Bulan', 'Sampul Bulan di Hutan Ajaib.png'],
  ['Matahari', 'Poster Mitos Matahari dan Naga.png'],
  ['Bintang', 'Poster Fantasi Bintang Tere Liye.png'],
  ['Ceros dan Bajozar', 'Sampul Ceros dan Bajozar Bernuansa Musim Dingin.png'],
  ['Selena', 'Poster Fantasi Teal Selena.png'],
] as const

test('Bumi Series: six local coverbooks, title + Tere Liye', () => {
  expect(block).toContain('BUMI_COVERBOOKS')
  for (const [title, file] of COVERS) {
    expect(block).toContain(`title: '${title}'`)
    expect(block).toContain(file.replaceAll(' ', '%20'))
    expect(existsSync(new URL(`../../../docs/design/coverbook/${file}`, import.meta.url))).toBe(
      true,
    )
    expect(existsSync(new URL(`../public/coverbook/${file}`, import.meta.url))).toBe(true)
  }
  expect(block).toContain("authors: ['Tere Liye']")
  expect((block.match(/authors: \['Tere Liye'\]/g) ?? []).length).toBe(6)
})

test('no fake identifier; local cover + real Open Library id merge', () => {
  expect(block).not.toContain('openlibrary_id:')
  expect(block).not.toContain('isbn10:')
  expect(block).not.toContain('isbn13:')
  expect(block).not.toContain('google')
  expect(block).not.toContain("source: 'google'")
  expect(novel).toContain("source: 'openlibrary'")
  expect(novel).toContain('searchBooksServer')
  expect(novel).toContain('openlibrary_id')
  expect(novel).toContain('isbn10')
  expect(novel).toContain('isbn13')
  expect(novel).toContain('cover_url: book.cover_url')
})

test('Bumi path uses coverbooks; other tabs unchanged', () => {
  expect(novel).toContain("if (key === 'bumi')")
  expect(novel).toContain('await bumiCoverbooks()')
  expect(novel).toContain('OpenBookCard')
  expect(novel).toContain('coverFit="contain"')
  expect(novel).toContain("'harry-potter'")
  expect(novel).toContain("'percy-jackson'")
  expect(novel).toContain("'hunger-games'")
})

test('clickable like other coverbooks + no-id fallback', () => {
  expect(openCard).toContain('openBook(candidate)')
  expect(openCard).toContain('role="button"')
  expect(openCard).toContain('onKeyDown')
  expect(open).toContain('hasAnyIdentifier(candidate)')
  expect(open).toContain('/books?q=')
  expect(open).toContain('encodeURIComponent(candidate.title)')
  expect(open).not.toContain('google_books_id')
  expect(open).not.toContain('OR: []')
})

test('no fake zero reviews', () => {
  expect(card).toContain('book.reviewCount != null')
  expect(card).not.toContain('book.reviewCount ?? 0')
  expect(card).not.toContain('0 ulasan')
})
