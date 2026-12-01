# Book detail redesign Implementation Plan

> REQUIRED SUB-SKILL: executing-plans (Native).

**Goal:** Redesign `/books/[id]` sesuai HTML full-color dengan data/aksi nyata.

**Architecture:** `page.tsx` (server) mengambil data + merender `BookShowcase`, `EvaluationPanel`, `ReviewsSection` yang direstyle; client component memanggil server action existing + `updateProgress` baru.

**Tech Stack:** Next.js 16, Tailwind `home-*`, React 19, bun test.

**Spec:** `docs/superpowers/specs/2026-12-01-book-detail-redesign-design.md`

## Global Constraints
- No DB/schema/backend/Supabase change (server action app-level boleh); no new dep; no dummy/lh3 images; no fake links.
- Rate/status/favorite/like/comment/delete/follow = aksi existing; `updateProgress` baru.
- lint/typecheck/test/build hijau; `git checkout -- apps/web/next-env.d.ts`.

## Review Focus
1. Data rating/status/favorit/progres nyata; tanpa angka halaman total palsu.
2. Semua aksi berfungsi & keamanan (owner) terjaga.
3. Token sesuai HTML (mint band, badge, card, star, comment border turquoise, footer).
4. Komentar/like/follow/hapus existing tidak rusak.
5. Test lama di-update jujur.

## Task 1: server action updateProgress + BookShowcase/EvaluationPanel
Files: Modify `apps/web/app/books/[id]/review-actions.ts`; Create `apps/web/src/components/book-showcase.tsx`, `evaluation-panel.tsx`; Test `apps/web/tests/book-detail-redesign.test.ts`.
- [ ] RED: `updateProgress` use server + clamp; showcase mint band + breadcrumb + cover + badge + rating + progress; evaluation 5 star + textarea + Publish Review.
- [ ] GREEN; verify; commit.

## Task 2: page.tsx assembly + restyle BookActions/FavoriteButton
Files: Modify `apps/web/app/books/[id]/page.tsx`, `book-actions.tsx`, `favorite-button.tsx`; Test lanjutan.
- [ ] RED: page renders BookShowcase, EvaluationPanel, ReviewsSection, ProfileFooter; book-actions token home-*; favorite token home-*; no gray classes.
- [ ] GREEN; verify; commit.

## Task 3: ReviewsSection redesign + verify
Files: Modify `apps/web/app/books/[id]/reviews-section.tsx`; Test `apps/web/tests/reviews-section-redesign.test.ts`.
- [ ] RED: white card, inisial avatar, star, like, comment border-l turquoise, follow, hapus, aksi existing; no lh3 images.
- [ ] GREEN; full lint/typecheck/test/build; update stale tests honestly; commit; review.
