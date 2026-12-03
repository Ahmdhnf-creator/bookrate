# Logo change — design

## Intent & why
User menyetujui **A**: logo baru `docs/design/mentahan/logo.png`; navbar brand pakai logo itu.

## Current
`apps/web/public/logo.png` byte-identical, but brand `menu_book`; `/logo.png` only default avatar. Source raw `docs...` currently untracked; public tracked.

## Approach
- **A (dipilih):** copy not move; track raw + public; `<img src="/logo.png" alt="" aria-hidden="true" className="h-9 w-auto max-w-[10rem] object-contain">`; retain `Readora`, `/`, `menu_book` removed only, default avatar; no layout redesign.
- B no `menu_book` removal — ditolak. C remove `Readora` — ditolak.

## Goals / non-goals / anti-goals
- Goal: actual logo used; no visual claim; no dummy; no DB/API/dep.
- Non-goal: raw delete, `menu_book` elsewhere, `NovelSeries`, `BumiSeries`, avatar behavior, brand text removal.
- Anti-goal: fake asset, invent redesign.

## Constraints
- exact `docs/design/mentahan/logo.png`, `apps/web/public/logo.png`, `/logo.png`, `alt=""` + `aria-hidden`; `Readora`; link `/`; `h-9 w-auto max-w-[10rem] object-contain`.
- `src={avatarUrl ?? '/logo.png'}` unchanged.
- TDD; native verify; `next-env` restored.
