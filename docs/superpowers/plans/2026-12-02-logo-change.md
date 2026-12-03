# Logo change Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `docs/design/mentahan/logo.png` becomes tracked raw + used `/logo.png` navbar brand.

**Architecture:** copy not move; `apps/web/src/components/navbar.tsx` brand `menu_book`→img; no other logo use. 

**Tech Stack:** Next.js React bun test native Windows.

**Spec:** `docs/superpowers/specs/2026-12-02-logo-change-design.md`

## Global Constraints
- exact `docs/design/mentahan/logo.png`, `apps/web/public/logo.png`, `/logo.png`, 880×127; raw + public byte-identical; tracked raw.
- no delete raw; `Readora`; link `/`; `alt="" aria-hidden="true"`; `h-9 w-auto max-w-[10rem] object-contain`.
- `src={avatarUrl ?? '/logo.png'}` unchanged; no `menu_book` brand; other `menu_book`; `NovelSeries`; `BumiSeries`; no DB/API/dep; no visual claim.
- TDD; native verify; `next-env` restored.

## Review Focus
1. **correct source** raw + public + `/logo.png`.
2. **actual brand** `menu_book` replaced; no text-only fallback.
3. **layout** `h-9 w-auto max-w-[10rem] object-contain`; not square crop.
4. **a11y** `alt="" aria-hidden`; `Readora`; `/`.
5. **unchanged** avatar; no Novel/Bumi; no DB/API/dep.

### Task 1: use new logo

**Files:** `apps/web/src/components/navbar.tsx`; `apps/web/public/logo.png`; `docs/design/mentahan/logo.png`; `apps/web/tests/logo-change.test.ts`.
- [ ] RED source-scan + existsSync + byte-compare prep.
- [ ] copy; replace `menu_book`; retain `Readora`, `/`, avatar.
- [ ] verify native; restore `next-env`; commit.
- [ ] review/finishing optional.
