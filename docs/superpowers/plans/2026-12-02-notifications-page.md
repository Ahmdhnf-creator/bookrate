# Notifications page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: executing-plans (Native; user "setuju" + pola sesi).

**Goal:** Halaman `/notifications` berisi riwayat penuh (tab Notifikasi / Aktivitas, 50 item), dropdown bell jadi preview 5+5 + "Lihat semua".

**Architecture:** Server component `/notifications` memakai raw SQL dalam `withUserContext` (RLS) dengan pagination tetap limit 50; `searchParams.tab` (`notifikasi`|`aktivitas`); `NotificationCenter` dipangkas jadi preview + CTA.

**Tech Stack:** Next.js 16, React 19, Tailwind v4 kalem, bun test, Prisma `$queryRawUnsafe`.

**Spec:** `docs/superpowers/specs/2026-12-02-notifications-page-design.md`

## Global Constraints
- $queryRawUnsafe dalam withUserContext; tabel di luar Prisma schema.
- `await searchParams` (Next16); tab default `notifikasi`; `?tab=aktivitas`.
- Link buku dari `book_id` hasil join `reviews` (BUKAN `review_id`); aktor → `/users/<username>`.
- Tanpa backend/DB/schema/Supabase change; no dep; no dummy/fake link; no feature removal.
- `lint/typecheck/test/build` hijau; `git checkout -- apps/web/next-env.d.ts`; test RED→GREEN.

## Review Focus
1. Riwayat lengkap 50 item, tidak hanya 10; tab benar-benar mengganti daftar.
2. Link buku pakai `book_id` join reviews (regresi High sebelumnya tidak terulang).
3. Login gate (session null → aman, tanpa query).
4. Dropdown jadi preview 5+5 + CTA nyata ke `/notifications`; badge tetap di bell.
5. Tidak ada perubahan DB/feature lain; empty state per tab.

## Task 1: Halaman /notifications
Files: Create `apps/web/app/notifications/page.tsx`; Test `apps/web/tests/notifications-page.test.ts`.
- [ ] RED: `await searchParams`; `tab` default notifikasi; `?tab=aktivitas`; `$queryRawUnsafe`×2; `public.notifications`, `public.activities`, `left join public.reviews`, `r.book_id`; `limit 50`; `/books/${n.book_id}`; `/users/`; empty state; no BookRate.
- [ ] GREEN implement; verify; commit.

## Task 2: Dropdown preview + CTA
Files: Modify `apps/web/src/components/notification-center.tsx`; Test `apps/web/tests/notification-center.test.ts`.
- [ ] RED: `limit 5` (dua query); `href="/notifications"`; teks "Lihat semua"; `n.book_id` link tetap.
- [ ] GREEN implement; verify full; commit.

**Self-review:** spec tertutup; types konsisten; review focus → test; proportion OK.
