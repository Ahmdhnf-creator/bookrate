# Logo variants light/dark — design

## Intent & why
User menyetujui **A**. Logo revisi `docs/design/mentahan/logo hitam.png` + `logo putih.png`. **Ganti semua logo lama.** `hitam`/black for `cerah`/light backgrounds; `putih`/white for `gelap`/dark backgrounds.

## Current
`Navbar` light `/logo.png`, `menu_book` removed; default avatar `/logo.png`; `Footer` dark `menu_book` + gradient; `ProfileFooter` no logo; no metadata icons; no `favicon`. Old `apps/web/public/logo.png`. Previous `docs/.../logo.png` no longer present.

## Approach A
- copy/track raw `logo hitam.png`, `logo putih.png`; no move/delete.
- `apps/web/public/logo-black.png` black; `apps/web/public/logo-white.png` white; `apps/web/public/logo.png` **alias black** for backward compat, not used in new code.
- `Navbar` `bg-home-cream` + profile `bg-white` → `/logo-black.png`; `Footer` `bg-home-deep-navy` → `/logo-white.png`.
- `avatarUrl ?? '/logo-black.png'`; retain `Readora`; no `menu_book` brand; other `menu_book`.
- `alt="" aria-hidden`, `h-9 w-auto max-w-[10rem] object-contain`, footer h-8; no layout redesign.
- no `ProfileFooter` addition; no favicon/metadata change; no DB/API/schema/`@bookrate/db`/new dep.
- update tests; no visual claim; native verify; `next-env` restored.
