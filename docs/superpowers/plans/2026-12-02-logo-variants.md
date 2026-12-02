# Logo variants light/dark Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** revised black/white logo everywhere; black on light, white on dark.

**Architecture:** `Navbar` black `/logo-black.png`; `Footer` white `/logo-white.png`; avatar black; public `/logo.png` black alias; no `menu_book` brand.

**Tech Stack:** Next.js React Tailwind bun test native Windows.

**Spec:** `docs/superpowers/specs/2026-12-02-logo-variants-design.md`

## Global Constraints
- A; `docs/design/mentahan/logo hitam.png`; `docs/design/mentahan/logo putih.png`; track raw; copy not move; no old `docs/...logo.png`.
- `apps/web/public/logo-black.png`; `apps/web/public/logo-white.png`; `apps/web/public/logo.png` alias black; 281×146; byte-identical; new code no `/logo.png`.
- `Navbar` `bg-home-cream` + `bg-white` → black; `Footer` `bg-home-deep-navy` → white; `avatarUrl ?? '/logo-black.png'`.
- no `menu_book` brand; other `menu_book`; `Readora`; `ProfileFooter` unchanged; no favicon/metadata; no layout; no DB/API/schema/`@bookrate/db`/new dep.
- `alt="" aria-hidden`; `object-contain`; `w-auto`; `next-env` restored; no visual claim.

## Review Focus
1. **light/dark mapping** `Navbar` black; `Footer` white; `avatar` black.
2. **all old logo removed** `/logo.png`, old custom `menu_book`, no old public; new code uses variants; `/logo.png` alias only.
3. **exact source** revised raw + public byte-identical; tracked; no old `docs/...logo.png`.
4. **a11y** `alt="" aria-hidden`; `Readora`; `object-contain`.
5. **scope** `ProfileFooter`; other `menu_book`; `NovelSeries`; `BumiSeries`; no DB/API/dep; stale tests updated.

### Task 1: revised logo variants

**Files:** `navbar.tsx`, `footer.tsx`, public `logo.png` + `logo-black.png` + `logo-white.png`, raw two, `apps/web/tests/logo-change.test.ts`, `navbar.test.ts`, `navbar-design.test.ts`, `footer-design.test.ts`.
- [ ] RED source scan + exact + assets; no `/logo.png` new; `Footer` white; `Navbar` black; no old raw.
- [ ] GREEN copy + replace all.
- [ ] verify native; restore `next-env`; commit; review/finishing optional.
