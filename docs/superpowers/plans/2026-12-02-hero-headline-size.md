# Hero headline white + larger again Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `Thousands of books are waiting to be discovered.` `h1` white + `text-5xl md:text-7xl`.

**Architecture:** `apps/web/src/components/hero-section.tsx` `h1` classes + `apps/web/tests/hero-section-background.test.ts`. No other file.

**Tech Stack:** Next.js 16, Tailwind, bun test, native Windows PowerShell + `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-02-hero-headline-size-design.md`

## Global Constraints
- `text-white`; `text-5xl md:text-7xl`; retain `font-home-display font-bold leading-tight md:leading-tight md:tracking-[-0.5px]`.
- no background/overlay/subtitle/layout/content/API/DB/schema/@bookrate/db/novel/dep.
- TDD; update stale test honestly; native `lint/typecheck/test`, `apps/web NODE_ENV=production build`; `git checkout -- apps/web/next-env.d.ts`; no visual claim.

## Review Focus
1. **White** — `h1 text-white`, no `text-home-cream` h1.
2. **Larger again** — `text-5xl md:text-7xl`, not `text-4xl md:text-6xl`.
3. **Retained** — `font-home-display font-bold leading-tight md:leading-tight md:tracking-[-0.5px]`.
4. **Unchanged** — headline text, subtitle, `SearchBar`, chips, login, hero bg, overlay, `BumiSeries`, `Novel Series`.
5. **No DB** — no API/DB/schema/@bookrate/db/novel/dep.

### Task 1: bump h1 size

**Files:** Modify `apps/web/src/components/hero-section.tsx`, `apps/web/tests/hero-section-background.test.ts`.

- [ ] **Step 1 RED:** update test `text-4xl`→`text-5xl`, `md:text-6xl`→`md:text-7xl`, add `not.toContain('text-4xl')`, `not.toContain('md:text-6xl')`; run targeted; FAIL.
- [ ] **Step 2 GREEN:** edit `h1` classes only; `text-white` already present; run targeted + full.
- [ ] **Step 3:** verify native; `next-env` restored; commit `feat(web): Hero headline larger again (text-5xl md:text-7xl) white`.
- [ ] **Step 4:** review/finishing optional.

**Interfaces:** no prop changes; h1 same; no coverFit.
