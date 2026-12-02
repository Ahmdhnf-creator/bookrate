# Carousel two rows + horizontal scroll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Most Popular & Last Evaluated `BookCarousel`: 2 rows + horizontal scroll.

**Architecture:** `apps/web/src/components/book-carousel.tsx` container `flex`→`grid grid-flow-col grid-rows-2 auto-cols-[14rem] sm:auto-cols-[15rem]`; retain `no-scrollbar snap-x snap-mandatory gap-6 overflow-x-auto pb-2`. Only shared component.

**Tech Stack:** Next.js 16 React Tailwind bun test native Windows PowerShell `bun.exe`.

**Spec:** `docs/superpowers/specs/2026-12-02-carousel-two-row-design.md`

## Global Constraints
- A; no prop; no data/sort/limit/card/home-order; no DB/API/dep.
- retain child `w-56 shrink-0 snap-center sm:w-60`, `scrollBy`, buttons, `href`, `no-scrollbar`.
- TDD; native verify; `next-env` restored; no visual claim.

## Review Focus
1. **2 rows + horizontal** — `grid-flow-col grid-rows-2`, `overflow-x-auto`, not `flex`.
2. **column pairing** — auto columns 14/15rem, gap 6; snap `snap-x snap-mandatory snap-center`.
3. **scroll buttons** — `scrollBy` unchanged, `aria-label`.
4. **both sections** — applies `BookCarousel`; `Most Popular`, `Last Evaluated`, `?sort=`, `cards` unchanged.
5. **empty/limit** — `Belum...`, `limit 12`, no fake; no DB/API/Novel/dep.

### Task 1: BookCarousel 2-row grid + horizontal scroll

**Files:** Modify `apps/web/src/components/book-carousel.tsx`; Create `apps/web/tests/carousel-two-row.test.ts`.

- [ ] RED source-scan `grid`, `grid-flow-col`, `grid-rows-2`, `auto-cols-[14rem]`, `sm:auto-cols-[15rem]`, `snap-x snap-mandatory`, `overflow-x-auto`, `no-scrollbar`, `scrollBy`, retained `w-56 shrink-0 snap-center sm:w-60`, no `flex snap-x`; `app/page.tsx` Most Popular + Last Evaluated unchanged.
- [ ] GREEN container class; no other change.
- [ ] verify native; `next-env` restored; commit `feat(web): two-row horizontal-scroll carousels`.
- [ ] review/finishing optional.

**Interfaces:** no prop changes; `BookCarousel({title,subtitle,href,children})`.
