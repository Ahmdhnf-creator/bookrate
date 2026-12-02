# Novel Series Bumi coverbook — design

## Intent & why
User menyetujui **A**. Novel Series tab `bumi` memakai **coverbook lokal `docs/design/coverbook`**, 6 buku `Bumi` + judul + `Tere Liye`, klik seperti `OpenBookCard`.

## Assets (copy not move; raw retained)
- `Poster Mistik BUMI Hijau Emas.png` → Bumi
- `Sampul Bulan di Hutan Ajaib.png` → Bulan
- `Poster Mitos Matahari dan Naga.png` → Matahari
- `Poster Fantasi Bintang Tere Liye.png` → Bintang
- `Sampul Ceros dan Bajozar Bernuansa Musim Dingin.png` → Ceros dan Bajozar (asset `Bajozar`; bukan `Batozar`)
- `Poster Fantasi Teal Selena.png` → Selena

Copy to `apps/web/public/coverbook/`; source raw unchanged. PNG; no image input/pixel claim.

## Approaches
- **A (dipilih):** `NovelSeries bumi` `BUMI_COVERBOOKS`, `coverFit=contain`, `OpenBookCard`, merge real OL id/isbn per title, local cover, no fake ids; `openBook` fallback `/books?q=`.
- B `OpenBookCard` link `/books?q=` only — ditolak.
- C new component — ditolak.

## Goals / non-goals / anti-goals
- Goal: six local coverbooks, titles, `Tere Liye`, clickable `openBook`; no fake; no DB change; no visual claim.
- Non-goal: other tabs; `hero`; `BumiSeries`; `public.books` schema; `@bookrate/db`; sorting.
- Anti-goal: synthetic `openlibrary_id`; fake review count; delete raw; dummy.

## Constraints & keputusan
- `BookCandidate.source:'openlibrary'`; no Google.
- `hasAnyIdentifier`; `public.books` insert-only + `ON CONFLICT DO NOTHING`; `openBook` unchanged insert; **no identifier fallback `/books?q=title`**; `openlibrary_id`/isbn from real OL only; no invented IDs.
- Local `cover_url` wins; OL provides id/metadata; `authors:['Tere Liye']`, exact `title`.
- `openBook` `hasAnyIdentifier` guard; `OR` no empty; no `google_books_id`.
- `BookCard` renders `reviewCount` only if provided, not `??0` fake; `OpenBookCard` passes no count. (Careful no unrelated regression.)
- No DB/API/schema/new dep; native verify; no visual claim.
