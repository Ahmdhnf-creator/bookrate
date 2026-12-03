# Balance logo + Readora Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** smaller logo + matching `Readora` text proportions.

**Architecture:** `Navbar` h6 + text-lg; `Footer` h5 + text-base; gap2. 

**Spec:** `docs/superpowers/specs/2026-12-02-logo-balance-design.md`

## Global Constraints
- `Navbar` `h-7→h-6`, `max-w-[7rem]→max-w-[6rem]`, `Readora text-xl→text-lg`; `Footer` `h-6→h-5`, `max-w-[6rem]→max-w-[5rem]`, `Readora text-lg→text-base`; `gap-2.5→gap-2`.
- no `Readora` removal, font-semibold, `font-home-display`, `tracking-tight`, `/`, `alt`, `object-contain`, `w-auto`, `header h-16`, `avatar h-6`, assets, `menu_book`, DB/API/schema/@bookrate/db/dep, visual claim.
- TDD; native verify; `next-env` restored.

## Review Focus
1. logo + `Readora` paired size.
2. both sections.
3. `Readora` retained.
4. gap.
5. no unrelated.

### Task 1
**Files:** `navbar.tsx`, `footer.tsx`, `apps/web/tests/logo-change.test.ts`.
- [ ] RED exact classes; FAIL. [ ] GREEN edit. [ ] native verify + commit. [ ] review/finishing optional.
