# Shrink logos again Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** reduce logo everywhere one step.

**Architecture:** class-only reductions in `navbar.tsx`, `footer.tsx`. 

**Spec:** `docs/superpowers/specs/2026-12-02-logo-shrink-design.md`

## Global Constraints
- `Navbar` `h-9→h-7`, `max-w-[10rem]→max-w-[7rem]`; `Footer` `h-8→h-6`, `max-w-[9rem]→max-w-[6rem]`; `h-7 w-7→h-6 w-6` avatar fallback.
- no source/public changes; `Readora`, `Readora` font, h16, `gap`, `object-contain`, `w-auto`, `alt`, `/`, `object-cover` actual avatar; no DB/API/dep; no visual claim.

## Review Focus
1. **both brand logos** shrunk; max width reduced.
2. **fallback avatar** shrunk; actual avatar unaffected.
3. **not text** `Readora` + font unchanged.
4. **layout** no h16/gap change.
5. **unchanged** no `apps/web/public`, `menu_book`, `ProfileFooter`, `apps/mobile`, `app/layout`, `@bookrate/db`.

### Task 1: shrink logos

**Files:** `navbar.tsx`, `footer.tsx`, `apps/web/tests/logo-change.test.ts`.
- [ ] RED update test exact classes + not old sizes; FAIL.
- [ ] GREEN class edit.
- [ ] native verify + restore `next-env` + commit.
- [ ] review/finishing optional.
