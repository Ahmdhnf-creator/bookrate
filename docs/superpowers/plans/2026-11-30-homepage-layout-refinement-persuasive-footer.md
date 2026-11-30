# Homepage Layout Refinement — Persuasive Section & Footer — Implementation Plan

> **STATUS: DRAFT for review. NOTHING built. Nothing in this document authorizes implementation.** User instruction: *"Untuk tahap sekarang, cukup buat task plan dan tunggu review serta approval saya. Jangan mulai BUILD."* Stop here; no code, no installs, no config/DB changes, until user approves. User said empty/unfinished parts will be directed later.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine `/` (apps/web homepage) per the referenced screenshot + spec: preserve structure A–E, fill the empty area after the Bumi Series banner with a persuasive "social reading" section (F), add a 4-column footer (G), keep it responsive — **without** changing tech stack, backend/DB/Supabase, removing features, adding dependencies, faking links/assets, or using dummy data.

**Architecture:** Two NEW presentational components (`persuasive-section.tsx`, `footer.tsx`) inserted in `apps/web/app/page.tsx`; reuse existing kalem design tokens + `BookCard`/`OpenBookCard`; routes-only links; TDD per task. **Honest scope split (this is the key finding):** F and G are buildable independently; **A–E + logo/name + Bumi Series + navbar/hero details CANNOT be verified from the screenshot because THIS MODEL CANNOT READ IMAGES, and several are NOT present in the repo** — those parts are listed as **Blocked / needs user confirmation + assets**, NOT promised as "preserved".

**Tech Stack:** Next.js 16 App Router (apps/web, `AGENTS.md` Next16 rules), React 19, Tailwind v4 (`@theme` kalem in `globals.css`), `bun test`, Prisma `@bookrate/db`, Supabase (unchanged).

**Spec:** user's "Task: Homepage Layout Refinement — Persuasive Section & Footer" (this conversation) + `docs/design/` (`docs/design/utama/tampilan utama.png`, `docs/design/mentahan/*`, `docs/design/README.md`). Reference screenshot is authoritative in the prompt, **but it cannot be machine-read here** (see Constraints + Review Focus).

---

## 0. Honest status of THIS planning step (not building)

- Recon done read-only: `apps/web/app/page.tsx`, `apps/web/src/components/{nav-bar,search-bar,book-card,open-book-card}.tsx`, `apps/web/app/layout.tsx`, `apps/web/app/globals.css`, `apps/web/app/books/page.tsx`, `apps/web/app/books/new`, route tree, `apps/web/public`, `docs/design/*`, `apps/web/package.json`, `apps/web/AGENTS.md`.
- **Skills honored:** `brainstorming` → `writing-plans`; nothing built; **no `executing-plans`/`subagent-driven-development`** until user approves + picks execution.
- **NEXT16 (`apps/web/AGENTS.md`):** read `apps/web/node_modules/next/dist/docs/` before code; `await params/searchParams`; no inline `form action={async}`; **`npm run build`/`next lint`** behavior in Next 16 — confirm commands then; already repo uses `bun run lint`/`typecheck`/`test` native Windows.

---

## Global Constraints (verbatim from spec + repo)

- Reference screenshot is acuan utama for **struktur, proporsi, spacing, visual hierarchy**; **"Jangan membuat desain baru yang terlalu jauh dari referensi."**
- **STOP before BUILD**; plan only until user approval.
- **Study project structure + existing homepage + components + styling + assets + config first.**
- **No change technology; no install dependency; no change config** without approval.
- **A. Navbar preserve** (`logo + nama brand kiri; Most Popular; Last Evaluated; Recommended; Profil + Settings kanan`) — *see Blocked A*.
- **B. Hero preserve** (`Headline "Thousands of books are waiting to be discovered."; search bar buku+publisher+author; background hijau gelap tekstur subtle`) — *see Blocked B*.
- **C. Most Popular** (`white rounded container; judul; horizontal carousel; cover+judul+author; navigation arrows both sides`) — *see Blocked C*.
- **D. Last Evaluated** (`struktur konsisten C; buku terakhir dievaluasi; horizontal carousel`) — *see Blocked D*.
- **E. Featured Book Series preserve Bumi Series** (`background ilustrasi fantasi 2D yang sudah ada; judul + identitas Tere Liye / Bumi Series; carousel cover tengah; JANGAN ganti/buat ulang ilustrasi; cover tetap jelas`) — *see Blocked E*.
- **F. Persuasive Section fill empty area after E:** modern editorial elegant; big persuasive headline; short benefit description; supporting visual (illustration OR book+activity composition); CTA to explore books OR join community; answer **problem** (sulit temukan buku sesuai selera; bingung buku layak dibaca; tak ada referensi pembaca sejenis; membaca berhenti diri sendiri) + **solution** (rating+ulasan; rekomendasi pembaca reputasi baik; bagi pengalaman+rating; temukan teman membaca selera sama); **NOT generic SaaS landing.** **Copy (verbatim):** Headline `Baca lebih banyak. Temukan perspektif baru.`; Description `Setiap buku memiliki cerita, dan setiap pembaca memiliki perspektif. Temukan bacaan berikutnya melalui rating, ulasan, dan rekomendasi dari sesama pecinta buku.`; CTA `Mulai Jelajahi Buku`. (Mapping problem/solution into layout = my call, correctable.)
- **G. Footer** after F: col1 **Brand** (logo; short description; social if available); col2 **Explore** (`Most Popular; Recommended Books; Recently Evaluated`); col3 **Community** (`Discover Readers; Reading Community; About Us`); col4 **Support** (`Help Center; Contact; Privacy Policy; Terms of Service`); bottom **Copyright; brand name; dynamic year**; **"Jangan membuat link yang mengarah ke halaman yang belum tersedia. Sesuaikan dengan route yang benar-benar ada."**; social only if available. *See Blocked G + route map.*
- **Design direction:** minimalist; modern editorial; elegant; clean+spacious; warm comfortable reading; **warm cream/beige bg; dark forest green primary; white containers; consistent rounded corners; elegant readable typography; proportional spacing**; AVOID too many cards / excessive gradients / unnecessary ornament / cluttered / generic SaaS template. **Reuse repo kalem tokens** (`--color-background #f8f6f2`, `--color-accent #5c7c6e`, `--color-foreground #292524`, `--color-border #e7e3dd`, rounded-2xl) — *note repo accent is sage `#5c7c6e`, not the prompt's "dark forest green"; reconciling = needs user confirmation (see Blocked assets/design)*.
- **Responsive:** desktop match screenshot; tablet container+carousel; **mobile restructure proportionally, NOT just shrink desktop.** No out-of-scope.
- **No backend/database/schema/Supabase change; no dummy data replacing existing; no removing existing features; no out-of-scope; reuse components; no duplicates.**
- **No broken assets; no fake links; no new pages silently created; no invented social links.**
- **Verification after approval:** desktop/tablet/mobile; spacing/typography; carousels work; CTA+nav links work; no broken assets; no new lint/build errors. (This model cannot see pixels; user visual check.)
- Native Windows verification in this repo: `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build`, `git checkout -- apps/web/next-env.d.ts`. No secrets.

---

## Confirmed current state (FACT-CHECK vs your prompt)

| Prompt claims preserve | Repo reality (verified) |
|---|---|
| A navbar `Most Popular/Last Evaluated/Recommended/Profil/Settings` + logo + renamed name | `nav-bar.tsx`: text **`BookRate`** + **`Teman` + `My Akun` + `Logout`**; **no** `Most Popular/Last Evaluated/Recommended/Profil/Settings`; **rendered only when `session`** (`layout.tsx`); **no logo asset** |
| brand name already changed | `nav-bar.tsx` + `layout.tsx title` still **`BookRate`**; no rename in repo |
| logo already exists | **no `apps/web/public/`, no logo file** |
| B hero dark-green texture + search publisher/author + `Login` | `app/page.tsx` hero: EN headline + **ID** desc, `SearchBar`; **not dark-green texture**; `SearchBar` placeholder `Cari judul, penulis, atau ISBN…`, aria `Cari buku`, pushes `/books?q=`; **"publisher" search not verified**; `Login` hint only if `!session` |
| C `Most Popular` home carousel | **not on home**; `/books` `Most Popular→/books?sort=popular`; **no carousel component**; currently `Booming` grid (`/books?q=subject:fiction`,10) + `Recommend` grid (`bestseller`,5) + `Koleksi Kamu` |
| D `Last Evaluated` home carousel | **not on home**; `/books` `Last Evaluated→/books?sort=evaluated`; **no carousel** |
| E Bumi Series illustration `Bumi Series` + `Tere Liye` + carousel | **not on home; no Bumi Series asset in repo**; `docs/design/mentahan/{image79,path79,rect78}.png` unreadable |
| F empty area after E | true **area empty**, but **E itself not present** in repo |
| G footer | **no footer** in `layout.tsx`/`app` |
| Footer routes `Most Popular/Recommended Books/Recently Evaluated/Discover Readers/Reading Community/About Us/Help Center/Contact/Privacy Policy/Terms of Service` | real routes only `/ /account /books /friends /login /register /users` (+`/books/lists`,`/books/new`,`/books/[id]`,`/users/[username]`,…) |
| repo home currently | `apps/web/app/page.tsx`: Hero+Search → `Booming` → `Recommend` → `Koleksi Kamu`; `quoteOfDay` **fetched NOT rendered** |
| green dark bg / cream / sage | kalem: `#f8f6f2` bg, `#5c7c6e` sage accent, `#292524`, `#e7e3dd`, rounded; **not dark-forest-green hero; accent is sage not forest-green** |

**No image input (critical):** this model **cannot read images**. It attempted `read docs/design/utama/tampilan utama.png` → *"this model does not support image input."* **`docs/design/utama/tampilan utama.png` (5953×12661)** + `docs/design/mentahan/*.png` are **present but not viewable by the agent.** Screenshot-vs-screenshot matching **cannot be machine-verified.**

---

## File structure (what would change — nothing now)

**New (F):** `apps/web/src/components/persuasive-section.tsx`
**New (G):** `apps/web/src/components/footer.tsx`
**Modify:** `apps/web/app/page.tsx` (insert F before G; render G; **no data/backend change**)
**(Conditional, ONLY if user confirms + provides assets — Blocked):** `apps/web/src/components/nav-bar.tsx`, hero in `apps/web/app/page.tsx`, `apps/web/app/layout.tsx`, add assets under **`apps/web/public/`** (logo, Bumi Series illustration, texture), possibly a `carousel` component for C/D/E, `apps/web/app/globals.css` token tweaks, `layout.tsx` title/metadata, possibly new pages for missing footer routes (**only if user asks; not silent**).
**Tests:** `apps/web/tests/persuasive-section.test.ts`, `apps/web/tests/footer.test.ts`, (conditional tests for blocked parts).
**Not touched:** backend, DB, schema, Supabase, `public.books`, Google Books key, `reviews`/`library_entries`, `apps/web/next-env.d.ts`, migrations.

---

## Buildable-now tasks (independent; TDD; no external asset; no screenshot detail needed; no DB/config)

### Task F: `persuasive-section.tsx` + insert (Persuasive Section)

**Files:** Create `apps/web/src/components/persuasive-section.tsx`; Modify `apps/web/app/page.tsx`; Test `apps/web/tests/persuasive-section.test.ts`

**Interfaces:** Consumes kalem tokens only; no props needed (static editorial; optional `className`). Produces `export default function PersuasiveSection()`. Renders `<section aria-labelledby="persuasive-heading">`, `<h2 id="persuasive-heading">Baca lebih banyak. Temukan perspektif baru.</h2>`, exact description copy, CTA `<a href="/books">Mulai Jelajahi Buku</a>`, supporting **CSS-only** book/reading composition (no new image asset; **no** replacing Bumi; if user wants an illustration they must provide it — see Blocked). Problem→solution expressed in copy/layout (not SaaS template). Insert in `app/page.tsx` **after `{/* E ... */}` and before `<Footer/>`.**

- [ ] **Step 1: Write the failing test** (bun test source-scan + minimal render check, style of `comment-actions.test.ts`): file exports `PersuasiveSection`; contains `Baca lebih banyak. Temukan perspektif baru.`; contains `Setiap buku memiliki cerita, dan setiap pembaca memiliki perspektif. Temukan bacaan berikutnya melalui rating, ulasan, dan rekomendasi dari sesama pecinta buku.`; contains `Mulai Jelajahi Buku`; CTA href `/books`; `aria-labelledby`; not hardcoded fake link; `app/page.tsx` renders `<PersuasiveSection`. No `fetch`, no `@bookrate/db`, no new asset.
- [ ] **Step 2: Run test to verify it fails.** Run `bun test apps/web/tests/persuasive-section.test.ts`. Expected FAIL (no component).
- [ ] **Step 3: Implement `PersuasiveSection`.** Responsive Tailwind; reuse kalem; no new dep; no image; insert in `app/page.tsx`. 
- [ ] **Step 4: Run test + `bun run lint`, `typecheck`, `test`, `build`.** Expected PASS/0 error/0 fail. `git checkout -- apps/web/next-env.d.ts`.
- [ ] **Step 5: Commit** `feat(web): persuasive social-reading section on homepage`.

### Task G: `footer.tsx` + render (Footer)

**Files:** Create `apps/web/src/components/footer.tsx`; Modify `apps/web/app/page.tsx` (render at end); Test `apps/web/tests/footer.test.ts`

**Interfaces:** Consumes real routes + brand (`BookRate` unless user renames+provides logo); no new props. Produces `export default function Footer()`. Server component; **dynamic year `new Date().getFullYear()`**; no client JS. 

**Route map (ONLY real routes; omit unavailable; no fake links; no social without real URLs):**
- **Brand:** name `BookRate`; short description `Track, rate, and share your books.` (layout metadata) *or user-provided*; social **omitted** (none exist); logo **only if `apps/web/public/logo.*` provided** (else text name; **no broken image**).
- **Explore:** `Most Popular → /books?sort=popular`; `Recommended Books → /books`; `Recently Evaluated → /books?sort=evaluated`; (+ real `Book Lists → /books/lists`, `Tambah → /books/new` optional).
- **Community:** `Discover Readers → /users`; `Reading Community → /friends`; **`About Us` — no route → omitted** (or plain non-link text; NOT `href="#"`/`/about` unless user creates it).
- **Support:** **`Help Center`, `Contact`, `Privacy Policy`, `Terms of Service` — no routes → omitted** (NOT fake links) unless user asks create pages (out-of-scope, flagged).
- **Bottom:** `© {year} BookRate` (+ `All rights reserved.` optional), dynamic year.

- [ ] **Step 1: Write the failing test.** No fake links: **every `href` ∈ real routes** (`/`, `/books`, `/books?sort=popular`, `/books?sort=evaluated`, `/books/lists`, `/books/new`, `/users`, `/friends`, `/account`, `/login`, `/register`); **no `href="#"`, no `/about`, `/help`, `/contact`, `/privacy`, `/terms`, `/settings`, `/profile`**; no external/social without real URL; renders brand name; dynamic year (not hardcoded); `app/page.tsx` renders `<Footer`. 
- [ ] **Step 2: Run test to verify it fails.** `bun test apps/web/tests/footer.test.ts`. Expected FAIL.
- [ ] **Step 3: Implement `Footer`.** 4-col responsive (stack mobile); real routes; omit unavailable; no new dep; render in `app/page.tsx`. **No new pages.**
- [ ] **Step 4: Run test + lint/typecheck/test/build.** PASS; `git checkout -- apps/web/next-env.d.ts`.
- [ ] **Step 5: Commit** `feat(web): homepage footer (real routes only)`.

---

## Blocked tasks — NOT buildable without user confirmation + assets (explicit; not TBD silently)

### Blocked A: Navbar (`nav-bar.tsx` / `layout.tsx`)
Cannot verify screenshot; repo differs. **Your spec says preserve + `Most Popular/Last Evaluated/Recommended/Profil/Settings` + logo + renamed name.** Questions before any change:
1. **Which truth?** Keep current (`BookRate`,`Teman`,`My Akun`,`Logout`, session-only) or build spec version? 
2. **Navbar pre-login?** Currently hidden; spec says preserve navbar → show always? 
3. **`Most Popular/Last Evaluated/Recommended` nav links** → map to `/books?sort=popular`, `/books?sort=evaluated`, `/books`? (Recommended→? ; no separate recommended route.) 
4. **`Profil`→`/account` + `Settings`→?** (no separate settings route; `/account/edit` exists.) 
5. **Logo asset + exact brand name** (repo `BookRate`, no `public/`); **logo already exists + name changed** not found in repo. 
No change until user picks + provides asset/name. (Default keep current if nothing said.)

### Blocked B: Hero (`app/page.tsx`)
Preserve + **dark forest green texture** + search **book + publisher + author**. Repo hero differs; **no texture asset**; publisher search unverified. Questions:
1. Headline already exact `Thousands of books are waiting to be discovered.`? keep; only add texture? 
2. **Dark-green texture asset** (provide file; no asset in repo; **not invent**); accent sage vs dark forest green? 
3. **Search "publisher"**: repo `Cari judul, penulis, atau ISBN` + Google Books `q`; **adding publisher** = backend change?! user says **no backend change** → clarify (publisher in placeholder text vs actual search behavior). 
4. Language (repo `html lang="id"`, mixed EN/ID). 
No change until user confirms + provides asset.

### Blocked C/D: Most Popular + Last Evaluated (home, carousel)
**Not on home today; no carousel component;** `/books` already filters `sort=popular|evaluated`. Conflict with spec (home section + carousel + arrows). Questions:
1. **Add new home sections (C/D)** vs keep `Booming/Recommend` + link to `/books`? 
2. **No carousel exists** — building one = new component; screenshot can't be read to match arrows/proportions; **no dummy data**; data source (existing `searchBooksServer` + `/books?sort=`? which query for "Most Popular"/"Last Evaluated" on home? `public.books` + `reviews` stats `book_rating_summary` `profile_stats`… **no backend change**; reuse existing sources only). 
3. Reuse `OpenBookCard`. 
**Not built until user picks + confirms screenshot details.**

### Blocked E: Featured Book Series / Bumi Series
**No Bumi Series banner in repo; no illustration asset; can't read `docs/design/mentahan/*.png`.** Spec: don't replace/recreate illustration. Questions:
1. **Asset path/source** for Bumi Series 2D fantasy illustration (or is it the provided `docs/design/mentahan/*`? which piece?); 
2. **Tere Liye + Bumi Series identity** exact copy; **which book covers** in carousel + source (existing `public.books`? no dummy); 
3. **Cannot claim "preserve" if not in repo.** 
**Not built until user confirms asset + copy.**

### Blocked G+: Footer links for missing routes
`About Us`, `Help Center`, `Contact`, `Privacy Policy`, `Terms of Service`, social media, `Recommended Books`(?), `Most Popular`/`Recently Evaluated` route names — **no routes.** Spec says no link to unavailable pages. **Default omit.** Creating those pages = separate scope (not now). Social = omit unless user gives real URLs.

### Blocked assets + design tokens
- **No `apps/web/public/`.** No logo / Bumi / texture / illustration. 
- **Raw `docs/design/mentahan/{image79,path79,rect78}.png` unreadable** (no image support); unknown role. 
- **Accent:** repo **sage `#5c7c6e`**, not prompt "dark forest green". "warm cream" ~ `#f8f6f2`. Confirm before token changes. 
- **User says logo + name changed** — not found in repo.

---

## Review Focus (inputs/failure modes most likely to bite; each → test/verify; no task silently drops)

1. **Can't see images.** Screenshot not machine-readable; plan **cannot guarantee** structural/proportion match. **User must compare.** Don't claim match.
2. **Real routes only.** Every footer/nav href must be an existing route; **no `href="#"`, no fake `/about|/help|/contact|/privacy|/terms`, no invented social.** Test asserts allowlist.
3. **No broken assets.** No `apps/web/public`; **no `<img src>` without a real file.** Logo/Bumi/texture only if user provides; **no recreation** of Bumi illustration; **no dummy data.** 
4. **Preserve + scope.** No backend/DB/schema/Supabase change; no new dependency/config; no removing existing features; no out-of-scope; **existing home `Booming/Recommend/Koleksi`, `quoteOfDay`-unused, session-only navbar unchanged unless Blocked items approved.** 
5. **Responsive + a11y + hydration.** mobile restructure; `aria-labelledby`; `alt`; **dynamic year server-rendered**; no client-only hydration mismatch (precedent: `toISOString().slice(0,10)`); `pending`/`start` patterns; Next16 `'use server'`; **no new pages silently.**
6. **Kalem + no generic SaaS.** tokens; rounded; minimal ornament; warm cream + primary (confirm sage vs forest-green); "not generic SaaS landing."
7. **Conflicts are explicit.** Prompt "preserve X" vs repo lacking X (navbar, hero, Most Popular/Last Evaluated, Bumi, logo, name, routes, sage-vs-forest, id/EN, publisher-search) → **blocked + ask; do NOT silently "preserve" what isn't there; do NOT silently rename.**

---

## Verification (after approval; not run now)

- `bun run lint`, `bun run typecheck`, `bun run test`, `bun run build` (native Windows; `git checkout -- apps/web/next-env.d.ts`); no new errors. 
- New TDD tests RED→GREEN. 
- **Cannot verify visuals/screenshot** (no image input) → **user visual review**; user said they'll direct empty/unfinished parts. 
- No fake links/broken assets/dummy data; no DB/config/backend changes; no features removed.

---

## Self-Review (writing-plans checklist)

1. **Spec coverage:** F fully → Task F; G → Task G; preserve A–E + navbar + hero + assets + responsive + constraints + verification → **Blocked A–E/G+/assets** + Global Constraints; **explicit that A–E can't be promised** due no-image + missing repo reality. 
2. **Step scan:** Tasks F/G have precise test + signature + minimal impl + verify + commit; blocked items list exact questions, not silent TBD. 
3. **Type consistency:** `PersuasiveSection`/`Footer` names match tests + insertion; routes allowlist consistent. 
4. **Review Focus:** 7 items + per-task tests. 
5. **Proportion:** **Draft**; concrete only for buildable F/G; honest long "blocked" because spec asks preserve many not-present things + screenshot unreadable. 
6. **Conflicts resolved against spec honestly**, not silently.

**No build. Awaiting review + approval + answers to Blocked questions + (if needed) assets.**

---

## Open questions for you (short; please answer before any build; you said empty/unfinished will be directed)

1. **Image:** model **can't read images**; **plan from your text + repo.** Will you (a) confirm key facts vs repo table above, and (b) **provide assets as FILES** (logo, name, Bumi Series illustration, texture) + tell me **what `docs/design/mentahan/*.png` are**? 
2. **A navbar** truth + pre-login + which links + `Profil/Settings` mapping + logo/name. 
3. **B hero**: keep headline; add texture (file); **publisher search = placeholder text vs real behavior (no-backend claim)**; language. 
4. **C/D**: build new home `Most Popular`+`Last Evaluated` carousels vs keep `Booming/Recommend`+`/books` filters; **no-carousel today**; **data source** (existing only); screenshot details unverified. 
5. **E Bumi Series**: asset path + `Tere Liye`/`Bumi Series` copy + **which covers** + source; **not in repo.** 
6. **G footer**: confirm **omit** unavailable (`About Us`,`Help Center`,`Contact`,`Privacy Policy`,`Terms`,social) vs create pages (out-of-scope) vs non-link text; **real URLs** if any. 
7. **Brand**: name (repo `BookRate`; you say changed) + **sage `#5c7c6e` vs dark forest green** + **not creating new pages.**
8. **Execution method** (per writing-plans) + confirm **no build until approval**, then **subagent-driven vs native.**

**Jujur:** saya tak bisa menjanjikan match screenshot. Saya siap implementasi F+G saja dulu kalau kamu setuju, dengan sisanya ditahan sampai kamu mengarahkan yang kosong.
