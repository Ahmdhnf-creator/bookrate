# Hero Section background + headline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti background hero dengan `Perpustakaan Hangat di Balik Jendela Arkuas.png`, headline putih dan lebih besar.

**Architecture:** `apps/web/src/components/hero-section.tsx` background-div `style.backgroundImage` + `h1`; salin aset ke `apps/web/public`. Satu komponen, no new abstraction.

**Tech Stack:** Next.js 16, React, Tailwind, bun test, native Windows PowerShell + `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-02-hero-section-background-design.md`

## Global Constraints
- **A**; asset exact `docs/design/mentahan/Perpustakaan Hangat di Balik Jendela Arkuas.png`.
- Copy not move; raw remains; `apps/web/public/Perpustakaan Hangat di Balik Jendela Arkuas.png`.
- `/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png`.
- `/baner hero.png`, `apps/web/public/baner hero.png`, `/baner%20hero.png` fallback remains; overlay unchanged; `bg-cover bg-center`; `bg-home-deep-navy`.
- `h1` `text-white`, `text-4xl md:text-6xl`, `md:leading-tight`; retain `font-home-display font-bold leading-tight md:tracking-[-0.5px]`; no other hero content changes.
- `apps/web/public`; no `next.config`, DB/schema/`@bookrate/db`, API, dep; no Novel Series; no claim pixel-perfect/no-image-input; file path + dimensions + build verified.
- TDD source-scan + `existsSync`; `hero-section` only; native `bun run lint/typecheck/test`, `apps/web NODE_ENV=production bun run build`; `git checkout -- apps/web/next-env.d.ts`; tree clean.

## Review Focus
1. **Aset path yang salah** — `apps/web/public` public URL `/Perpustakaan%20Hangat%20di%20Balik%20Jendela%20Arkuas.png`, file copied exact, raw `docs` retained, not `docs` URL.
2. **Contrast headline** — `h1` `text-white`, no `text-home-cream` on h1, no `md:leading-[64px]`; `text-4xl md:text-6xl`; not pixel-perfect claim.
3. **Fallback/baner lama** — `/baner%20hero.png` not selected; `baner hero.png` file retained; no other public asset deleted.
4. **Overlay/layout** — `from-home-deep-navy/85 via-home-deep-sapphire/75 to-home-deep-navy/70`, `bg-cover bg-center`, `absolute inset-0`, `z-10`, spacing unchanged.
5. **Scope** — `SearchBar`, genre chips, login reminder, subtitle, `CHIPS`, Novel Series, `BumiSeries`, home order unchanged.
---

### Task 1: copy asset + replace hero bg + enlarge white h1

**Files:** Modify `apps/web/src/components/hero-section.tsx`; Create copy `apps/web/public/Perpustakaan Hangat di Balik Jendela Arkuas.png`; Create `apps/web/tests/hero-section-background.test.ts`. Source raw `docs/design/mentahan/Perpustakaan Hangat di Balik Jendela Arkuas.png`. NOT `@bookrate/db`, NOT `apps/web/next.config.mjs`, NOT Novel Series.

**Interfaces:** no component signature change; `HeroSection()` same; `style={{ backgroundImage: 'url(...)' }}`; `apps/web/public` asset; no `coverFit` involvement.

- [ ] **Step 1: RED test:** hero contains new URL, not `/baner%20hero.png` on background div; raw + copied `existsSync`; `h1` `text-white`, `text-4xl`, `md:text-6xl`, `md:leading-tight`, no `md:leading-[64px]`, no h1 `text-home-cream`; overlay + `bg-cover bg-center`; `/baner hero.png` source retained; `SearchBar`, `CHIPS`, subtitle unchanged.
- [ ] **Step 2:** Run `bun test tests/hero-section-background.test.ts --env-file=.env.local`; expect FAIL before copy/edit.
- [ ] **Step 3:** `cp docs/.../Perpustakaan... apps/web/public/...`; edit `hero-section.tsx`; no other change.
- [ ] **Step 4:** targeted + full `bun run test`; `lint`; `typecheck`.
- [ ] **Step 5:** `NODE_ENV=production bun run build`; `git checkout -- apps/web/next-env.d.ts`; commit `feat(web): Hero Section warm library background + larger white headline`.
- [ ] **Step 6:** request review/finishing if chosen.

## Reviewer commands
`bun test tests/hero-section-background.test.ts tests/no-google-books.test.ts --env-file=.env.local`; `bun run lint`; `bun run typecheck`; `bun run test`; `(apps/web) NODE_ENV=production bun run build`.
