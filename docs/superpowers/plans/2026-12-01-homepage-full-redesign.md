# Homepage full redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: executing-plans (Native, user "ubah total").

**Goal:** Redesign total homepage + navbar + footer sesuai HTML/CSS user, dengan data BookRate tetap asli.

**Architecture:** Token `home-*` baru di globals.css + font Google; komponen header/footer/server sections di `src/components`; halaman `app/page.tsx` menyusun 7 section; query DB existing diperluas dengan rating agregat; tab serial via `?series=` searchParams.

**Tech Stack:** Next.js 16, Tailwind v4, React 19, bun test, Prisma raw SQL, Google Fonts (link, bukan dep).

**Spec:** `docs/superpowers/specs/2026-12-01-homepage-full-redesign-design.md`

## Global Constraints
- No backend/DB/schema/Supabase change; no npm dep; no dummy data/fake ratings/href="#"; no image URL lh3.*.
- Token lama kalem tetap; komponen baru pakai `home-*`/nilai eksplisit.
- Header & footer global (root layout) → semua halaman ikut tampilan baru.
- Next16: `<link>` font di layout; `await searchParams`; server/client boundary benar.
- `lint/typecheck/test/build` hijau; `git checkout -- apps/web/next-env.d.ts`.

## Review Focus
1. Struktur & urutan section sesuai HTML (7 section + header/footer).
2. Warna/tipografi/spacing sesuai token HTML (tidak setengah-setengah).
3. Data nyata: rating & jumlah ulasan dari DB; kategori & serial pakai route/query nyata; tanpa angka palsu.
4. Interaksi: bell/friends dropdown, mobile drawer, carousel arrows, tab serial — semuanya berfungsi.
5. Tidak merusak integrasi existing (auth, notifikasi, buku, profil) & test lama di-update jujur.

## Task 1: Theme + fonts
Files: Modify `apps/web/app/globals.css`, `apps/web/app/layout.tsx`; Test `apps/web/tests/home-theme.test.ts`.
- [ ] RED: globals.css contains `--color-home-purple:#8957D8` etc (normalize whitespace), `--font-home-display`/`--font-home-body`; layout contains Google Fonts link + Material Symbols + class `material-symbols-outlined` rule; old kalem token `--color-accent: #5c7c6e` still present.
- [ ] GREEN implement; verify; commit.

## Task 2: Navbar + NotificationCenter restyle
Files: Modify `apps/web/src/components/navbar.tsx`, `apps/web/src/components/notification-center.tsx`; Test `apps/web/tests/navbar.test.ts`, `apps/web/tests/notification-center.test.ts`.
- [ ] RED: navbar h-16, max-w-7xl, gradient logo, `menu_book`, Readora Playfair, 3 nav links, bell+badge, `NotificationCenter`, Friends dropdown (My Friends/Discover Readers/Reading Activity), profil pill avatar+username, Logout, mobile drawer; notification center popover header "Notifications" + "View All" + /notifications + 5+5 + book_id link.
- [ ] GREEN implement; verify; commit.

## Task 3: Hero + SearchBar + genre chips
Files: Modify `apps/web/src/components/hero-section.tsx`, `apps/web/src/components/search-bar.tsx`; Test `apps/web/tests/hero-section.test.ts`.
- [ ] RED: bg image baner hero.png, gradient navy/sapphire, headline Playfair 56/32, body, search with icon+kuning button, 5 genre chips links, login reminder + dismiss; old assertions kept where still valid.
- [ ] GREEN implement; verify; commit.

## Task 4: Book cards + carousels (Most Popular / Last Evaluated)
Files: Modify `apps/web/src/components/book-card.tsx`, `apps/web/src/components/book-carousel.tsx`, `apps/web/app/page.tsx`; Test `apps/web/tests/home-most-popular-evaluated.test.ts`, `apps/web/tests/book-carousel.test.ts`.
- [ ] RED: card w-56 sm:w-60, border-t-4 rotasi palet, cover aspect-2/3, rating ★ + count dari query (`avg`, `count`), carousel arrows + See All, subtitle; query still LEFT JOIN + limit 12 + b.id asc; no fake rating constant.
- [ ] GREEN implement; verify; commit.

## Task 5: Categories + Novel Series + Persuasive
Files: New `apps/web/src/components/book-categories.tsx`, `apps/web/src/components/novel-series.tsx`; Modify `apps/web/src/components/persuasive-section.tsx`, `apps/web/app/page.tsx`; Test `apps/web/tests/home-new-sections.test.ts`, update `apps/web/tests/bumi-series.test.ts` / `persuasive-section.test.ts` honest.
- [ ] RED: 8 kategori warna+icon+link `/books?q=`; 4 tab serial via `?series=` + searchBooksServer + sapphire banner; community yellow-soft + 3 poin + CTA coral; no BumiSeries standalone (diganti NovelSeries).
- [ ] GREEN implement; verify; commit.

## Task 6: Footer + assembly + full verification
Files: Modify `apps/web/src/components/footer.tsx`, `apps/web/app/page.tsx`; Test `apps/web/tests/footer.test.ts`, `apps/web/tests/homepage-assembly.test.ts`.
- [ ] RED: footer deep-navy 12-col, brand gradient, 4 grup, © dynamic + tagline; page order Hero→Most Popular→Last Evaluated→Categories→Novel Series→Community→Footer; real links only.
- [ ] GREEN implement; full lint/typecheck/test/build; update stale tests honestly; commit.

**Self-review:** spec tertutup; types konsisten; review focus → test; proportion OK.
