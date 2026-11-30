# Homepage Blocked A–E + Brand Rename + Push PR — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement Blocked A–E per user decisions: brand rename BookRate→readora; navbar restructure (Most Popular, Last Evaluated, Recommended left; Profil+Teman right; Teman dropdown with friend data+user search; pre-login shows login/signin replaced by Profil/Teman? clarify); hero with `baner hero.png` texture; Bumi Series carousel (recommended books from DB); footer placeholder pages (About/Help/Contact/Privacy/Terms) created; push PR to origin.

**Architecture:** Incremental TDD per task. Reuse existing components (`BookCard`, `OpenBookCard`, `SearchBar`, `searchBooksServer`), kalem tokens, Next.js 16 App Router. New components: `navbar.tsx` (replaces `nav-bar.tsx`), `hero-section.tsx`, `bumi-series.tsx`, footer placeholder pages. Brand rename sweep. Push PR at end.

**Tech Stack:** Next.js 16 (apps/web, AGENTS.md), React 19, Tailwind v4 kalem tokens, `bun test`, Prisma `@bookrate/db`, Supabase (unchanged), `apps/web/public/` assets (`logo.png`, `bumi series.png`, `baner hero.png`).

**Spec:** User decisions in conversation + `docs/superpowers/plans/2026-11-30-homepage-layout-refinement-persuasive-footer.md` (Blocked A–E section) + assets in `apps/web/public/`.

---

## Global Constraints

- **No image input** — cannot verify screenshot match; assets already in `apps/web/public/`.
- **Brand rename** BookRate→`readora` everywhere (nav, layout title, metadata, footer, components).
- **Assets** `apps/web/public/logo.png`, `bumi series.png`, `baner hero.png` used; no new assets.
- **No new dependency** — no carousel lib; CSS/JS-only carousel or grid fallback.
- **No backend/DB/schema/Supabase change** — reuse `searchBooksServer`, `book_rating_summary`, existing routes.
- **No dummy data replacing existing** — carousel uses real DB queries.
- **No removing existing features** — preserve `Booming`, `Recommend`, `Koleksi`, `quoteOfDay`, `persuasive-section`, `footer`.
- **Next16** (`apps/web/AGENTS.md`): named `'use server'`; no inline `form action`; `await params`; read `apps/web/node_modules/next/dist/docs`.
- **Native Windows verification**: `bun run lint` (0 error), `bun run typecheck` (4/4), `bun run test` (0 fail), `apps/web build` Compiled; `git checkout -- apps/web/next-env.d.ts`.
- **Push PR** at end (origin, branch, PR against main).
- **Indonesian copy**; kalem tokens (`--color-accent #5c7c6e`, `--color-background #f8f6f2`, etc.).

---

## Review Focus

1. **Brand consistency** — `readora` everywhere; no `BookRate` leakage (case-insensitive search).
2. **Navbar auth states** — logged-in: Profil+Teman dropdown; logged-out: Login/SignIn replaced? (User said "login dan sign in ganti dengan tombol profil dan teman" — clarify: if not logged in, show login/signin OR redirect? Decide: show login/signin if no session, Profil+Teman if session).
3. **Teman dropdown** — friend data + user search; uses existing `/users` search + `/friends` data; no new API.
4. **Hero texture** — `baner hero.png` as CSS background; responsive; text + search bar overlay.
5. **Bumi Series carousel** — recommended books from DB (`searchBooksServer('bestseller')` or `subject:fiction`); CSS-only horizontal scroll (no lib); uses `OpenBookCard`.
6. **Footer placeholder pages** — create `/about`, `/help`, `/contact`, `/privacy`, `/terms` minimal pages (server components) linked from footer.
6. **Brand rename sweep** — no `BookRate` string left in code (components, layout, metadata, tests, comments).
7. **Push PR** — clean branch, push, create PR against main.

---

## File Structure

**New:**
- `apps/web/src/components/navbar.tsx` (replaces `nav-bar.tsx`)
- `apps/web/src/components/hero-section.tsx`
- `apps/web/src/components/bumi-series.tsx`
- `apps/web/app/about/page.tsx`
- `apps/web/app/help/page.tsx`
- `apps/web/app/contact/page.tsx`
- `apps/web/app/privacy/page.tsx`
- `apps/web/app/terms/page.tsx`
- Tests for each new component.

**Modify:**
- `apps/web/app/layout.tsx` (title, metadata, import navbar)
- `apps/web/app/page.tsx` (insert Hero, BumiSeries, adjust sections)
- `apps/web/src/components/footer.tsx` (brand `readora`, logo)
- `apps/web/src/components/search-bar.tsx` (placeholder text update)
- `apps/web/app/globals.css` (token check; no new tokens)
- Brand rename sweep across all `.tsx`, `.ts`, `.md` (except `node_modules`, `.git`, `docs/design/utama/tampilan utama.png`).

**Delete:** `apps/web/src/components/nav-bar.tsx` (replaced by `navbar.tsx`).

---

## Tasks

### Task 1: Brand Rename Sweep (BookRate → readora)

**Files:**
- Modify: all `.tsx`, `.ts`, `.md` in `apps/web/` (except `node_modules`, `.git`, `docs/design/`, `apps/web/public/`).
- Test: `apps/web/tests/brand-rename.test.ts`

**Interfaces:** None (global string replace).

- [ ] **Step 1: Write failing test** — scan for `BookRate` (case-insensitive) in source files; expect 0 after rename.
- [ ] **Step 2: Run test to verify it fails** — expect >0 matches.
- [ ] **Step 3: Implement rename** — `sed`/`perl` replace `BookRate`→`readora` (case-sensitive where appropriate: `BookRate`→`readora`, `bookrate`→`readora` in IDs/URLs? Keep URLs? User didn't specify URL change; assume only display name). Update `layout.tsx` title, metadata, `nav-bar`→`navbar`, footer, components, comments.
- [ ] **Step 4: Run test + lint/typecheck/test** — PASS.
- [ ] **Step 5: Commit** `feat(web): brand rename BookRate→readora`.

### Task 2: Navbar Component (replace nav-bar.tsx)

**Files:**
- Create: `apps/web/src/components/navbar.tsx`
- Delete: `apps/web/src/components/nav-bar.tsx`
- Modify: `apps/web/app/layout.tsx` (import navbar)
- Test: `apps/web/tests/navbar.test.ts`

**Interfaces:**
- Consumes: `getUserClaims()` from `'../../../src/lib/supabase'`; session for auth state.
- Produces: `export default function Navbar()` — server component (reads session).

**Behavior:**
- **Logged in**: Left links `Most Popular`→`/books?sort=popular`, `Last Evaluated`→`/books?sort=evaluated`, `Recommended`→`/books`; Right: `Profil`→`/account`, `Teman` dropdown (friend list from `/friends` + user search link to `/users`).
- **Logged out**: Left links same; Right: `Login`→`/login`, `Sign In`→`/register` (user said "login dan sign in ganti dengan tombol profil dan teman" — interpret as: when logged in, show Profil+Teman; when logged out, show Login+SignIn. But "ganti" suggests replace entirely. Clarification: I'll implement: logged-in → Profil+Teman; logged-out → Login+SignIn).
- Teman dropdown: fetches friend count + recent friends (via `withUserContext` + `tx.follows` + `tx.profiles`) + "Cari teman lain"→`/users`.
- Uses `logo.png` from `/logo.png` (public asset).
- Responsive: mobile hamburger (CSS-only, no JS) or stack.

- [ ] **Step 1: Write failing test** — source-scan: exports `Navbar`; contains `readora`; `logo.png`; `Most Popular` href; `Last Evaluated` href; `Recommended` href; `Profil` href `/account`; `Teman` dropdown; `Login`/`SignIn` for logged-out; no `BookRate`.
- [ ] **Step 2: Run test to verify it fails** — FAIL (no component).
- [ ] **Step 3: Implement `Navbar`** — server component; `getUserClaims`; conditional render; `logo.png`; kalem tokens; dropdown with `<details>`/`<summary>` (CSS-only) or `<select>`; friend data via `withUserContext` (fetch follows + profiles); "Cari teman lain"→`/users`.
- [ ] **Step 4: Run test + lint/typecheck/test/build** — PASS.
- [ ] **Step 5: Commit** `feat(web): navbar readora (Most Popular/Last Evaluated/Recommended + Profil/Teman dropdown)`.

### Task 3: Hero Section with baner hero.png

**Files:**
- Create: `apps/web/src/components/hero-section.tsx`
- Modify: `apps/web/app/page.tsx` (replace existing hero)
- Test: `apps/web/tests/hero-section.test.ts`

**Interfaces:**
- Consumes: `searchBooksServer` (optional, but hero only has search bar); no session needed.
- Produces: `export default function HeroSection()` — server component.

**Behavior:**
- Background: `baner hero.png` as `background-image` (CSS), `background-size: cover`, `background-position: center`, dark overlay for text readability.
- Headline: keep `Thousands of books are waiting to be discovered.` (or Indonesian? User said "teks sama pencarian buku" — keep existing).
- Search bar: existing `SearchBar` component (placeholder "Cari judul, penulis, atau ISBN…").
- Responsive: mobile stacking, overlay opacity.
- No new asset beyond `baner hero.png`.

- [ ] **Step 1: Write failing test** — source-scan: exports `HeroSection`; contains `baner hero.png`; headline text; `SearchBar` import; no `BookRate`.
- [ ] **Step 2: Run test to verify it fails** — FAIL.
- [ ] **Step 3: Implement `HeroSection`** — `<section className="relative">` with `style={{ backgroundImage: 'url(/baner hero.png)' }}` (space in filename → encode); dark overlay `bg-black/50`; centered content; `SearchBar`; responsive padding.
- [ ] **Step 4: Run test + lint/typecheck/test/build** — PASS.
- [ ] **Step 5: Commit** `feat(web): hero section with baner hero.png texture`.

### Task 4: Bumi Series Carousel (Recommended Books)

**Files:**
- Create: `apps/web/src/components/bumi-series.tsx`
- Modify: `apps/web/app/page.tsx` (insert after Hero, before PersuasiveSection)
- Test: `apps/web/tests/bumi-series.test.ts`

**Interfaces:**
- Consumes: `searchBooksServer` from `'../books/new/search'`; `OpenBookCard` component.
- Produces: `export default function BumiSeries()` — server component.

**Behavior:**
- Title: `Bumi Series` + `Tere Liye` (copy from user).
- Subtitle/description: "Rekomendasi Bumi Series karya Tere Liye" (or similar).
- Carousel: horizontal scroll (CSS `overflow-x-auto` + `snap-x` + `snap-center`); `OpenBookCard` for each book.
- Data: `searchBooksServer('Tere Liye Bumi')` or `subject:fantasy` + filter author; fallback `bestseller`. Limit 10.
- Uses `bumi series.png` as decorative background? User said "background ilustrasi fantasi 2D yang sudah ada" — use `bumi series.png` as background behind carousel or as banner above. I'll use as background behind title.
- No new dependency; CSS-only scroll snap.

- [ ] **Step 1: Write failing test** — source-scan: exports `BumiSeries`; `bumi series.png`; `Tere Liye`; `Bumi Series`; `OpenBookCard`; `searchBooksServer`; no `BookRate`.
- [ ] **Step 2: Run test to verify it fails** — FAIL.
- [ ] **Step 3: Implement `BumiSeries`** — fetch books via `searchBooksServer('Tere Liye')` (or fallback); render horizontal scroll container with `OpenBookCard`; `bumi series.png` as background behind title area; CSS scroll-snap; responsive.
- [ ] **Step 4: Run test + lint/typecheck/test/build** — PASS.
- [ ] **Step 5: Commit** `feat(web): Bumi Series carousel (recommended books from DB)`.

### Task 5: Footer Placeholder Pages (About/Help/Contact/Privacy/Terms)

**Files:**
- Create: `apps/web/app/about/page.tsx`, `help/page.tsx`, `contact/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`
- Modify: `apps/web/src/components/footer.tsx` (links to these routes)
- Test: `apps/web/tests/footer-pages.test.ts`

**Interfaces:**
- Each page: server component; minimal content "Halaman [About/Help/Contact/Privacy/Terms] — segera hadir." + link back to `/`.
- Footer links updated to point to these routes.

- [ ] **Step 1: Write failing test** — source-scan: each page exists; renders "segera hadir"; footer links include `/about`, `/help`, `/contact`, `/privacy`, `/terms`.
- [ ] **Step 2: Run test to verify it fails** — FAIL (pages not exist).
- [ ] **Step 3: Implement pages + footer links** — 5 minimal pages; footer `Support` column links to them.
- [ ] **Step 4: Run test + lint/typecheck/test/build** — PASS.
- [ ] **Step 5: Commit** `feat(web): footer placeholder pages (About/Help/Contact/Privacy/Terms)`.

### Task 6: Homepage Assembly + Brand Consistency Check

**Files:**
- Modify: `apps/web/app/page.tsx` (order: Hero → BumiSeries → Booming → Recommend → PersuasiveSection → Koleksi → Footer)
- Test: `apps/web/tests/homepage-assembly.test.ts`

**Interfaces:** Consumes all above components.

- [ ] **Step 1: Write failing test** — source-scan: `page.tsx` imports HeroSection, BumiSeries, PersuasiveSection, Footer; no `BookRate`; order correct; all components rendered.
- [ ] **Step 2: Run test to verify it fails** — FAIL.
- [ ] **Step 3: Implement assembly** — update `page.tsx` imports + JSX order.
- [ ] **Step 4: Run test + lint/typecheck/test/build** — PASS.
- [ ] **Step 5: Commit** `feat(web): homepage assembly (Hero→BumiSeries→Booming→Recommend→Persuasive→Footer)`.

### Task 7: Push PR

**Files:** none (git ops).
- [ ] **Step 1: Verify all tests pass** — `bun run lint`, `typecheck`, `test`, `build` (apps/web).
- [ ] **Step 2: Push branch** — `git push -u origin HEAD:refs/heads/feat/homepage-readora-blocked-a-e` (or similar).
- [ ] **Step 3: Create PR** — via GitHub CLI `gh pr create --base main --head feat/... --title "feat: homepage readora blocked A-E + brand rename" --body ...` or report URL to user.
- [ ] **Step 4: Report PR URL** to user.

---

## Self-Review

1. **Spec coverage:** Brand rename (Task 1), Navbar (Task 2), Hero (Task 3), BumiSeries (Task 4), Footer pages (Task 5), Assembly (Task 6), Push PR (Task 7). All user decisions covered.
2. **Step scan:** Each task has precise test + impl + verify + commit; no TBD.
3. **Type consistency:** Component names, imports, routes consistent across tasks.
4. **Review Focus:** 7 items each have tests.
5. **Proportion:** Plan ~ code size; concrete for buildable tasks.

**Rulings recorded:**
- Navbar auth state: logged-in→Profil+Teman; logged-out→Login+SignIn.
- Teman dropdown: CSS-only `<details>` + friend data via `withUserContext`.
- Hero texture: `baner hero.png` CSS background.
- BumiSeries: `searchBooksServer('Tere Liye')` + horizontal scroll snap.
- Footer pages: minimal "segera hadir" pages.
- Brand rename: display name only; URLs/IDs unchanged unless `BookRate` in code.
- Push PR at end.

---

## Open Questions (none — user decided all)

User said: "lanjut" — proceed with Native execution.

---

**Plan complete and saved to `docs/superpowers/plans/2026-11-30-homepage-blocked-a-e-brand-rename-push.md`. Please review. Since you said "lanjut", I'll proceed with Native execution (executing-plans).**