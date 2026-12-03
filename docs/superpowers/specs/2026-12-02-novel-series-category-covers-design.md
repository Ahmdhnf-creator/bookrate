# Novel Series per-category full covers — design

## Intent & why
User memilih **A** dan meminta: di **Novel Series**, hapus gambar statis Bumi Series, tampilkan cover per kategori. Klik `Bumi Series` → full cover buku Bumi Series; klik `Harry Potter` → full cover buku Harry Potter; dst.

## Approaches
- **A (dipilih):** hapus `<img src="/bumi%20series.png">` di `apps/web/src/components/novel-series.tsx`; pertahankan 4 tab `?series=`; render buku nyata via `searchBooksServer` + `OpenBookCard`; cover `object-contain`. Horizontal scroll tetap.
- B: juga ubah ke grid cover — ditolak.
- C: hapus gambar tapi pertahankan `object-cover` — ditolak.

## Goals / non-goals / anti-goals
- Goal: no static `/bumi series.png` in Novel Series; per-tab category books; full cover not cropped; clickable `OpenBookCard`; honest empty state.
- Non-goal: DB change; new assets; remove `apps/web/public/bumi series.png`; change legacy unrendered `BumiSeries`; change `/books` grid; redesign Novel Series.
- Anti-goal: dummy books/ratings; fake category cover; new dependency; Google Books.

## Constraints & keputusan
- `NovelSeries` tab keys `bumi`, `harry-potter`, `percy-jackson`, `hunger-games`; `?series=`.
- Real Open Library results; existing fallback `searchBooksServer(info.title)`; no fake counts. `15 Books`/`7 Books` pre-existing copy retained but not verified by app; **not new fake data**.
- Add optional `coverFit?: 'cover' | 'contain'` default `'cover'`; Novel Series uses `contain`. `BookCard` already `aspect-[2/3]`, `Image fill`, safe `object-cover`; no other callers break.
- `OpenBookCard` passes `coverFit`; `BookCard` chooses `object-contain`. `OpenBookCard` `openBook` behavior unchanged.
- `apps/web/src/components/bumi-series.tsx` (legacy unrendered) untouched; `bumi series.png` file stays.
- `@bookrate/db`, RLS, actions untouched.
- TDD RED→GREEN source-scan + no Google sweep; native `lint/typecheck/test/build`; `next-env.d.ts` restored.

## Left to builder
No other changes.
