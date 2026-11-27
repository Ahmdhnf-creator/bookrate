# Restruktur Beranda + Profil + Favorit + Rating Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax. Spec: `docs/superpowers/specs/2026-11-27-beranda-profil-favorit-rating-design.md`.

**Goal:** Beranda murni temukan buku; data pribadi (dibaca/favorit/booklist/rating) di Profil; rating tetap fitur utama; favorit independen.

**Architecture:** Navbar ringan + `/account`; `book_favorites` baru orthogonal; `reviews`/`library_entries`/`book_tags` reuse; `public.books` insert-only.

**Tech Stack:** Next.js 16 + Prisma 7 + Supabase RLS + Tailwind v4. Native Windows.

**Spec:** `docs/superpowers/specs/2026-11-27-beranda-profil-favorit-rating-design.md`

## Global Constraints
- `public.books` **insert-only** (INSERT+SELECT only); FK rating/library need stored book.
- `reading_status` WANT_TO_READ/READING/FINISHED; `library_entries` no `notes` SELECT; PK user+book.
- `book_favorites` PK(user_id,book_id); authenticated SELECT+INSERT+DELETE; RLS own.
- No commit secrets; `next-env.d.ts` revert; typecheck/lint/test hijau. 

## Review Focus
- Favorit + status baca simultan → `book_favorites` orthogonal. 
- Rating hanya buku tersimpan. 
- `public.books` insert-only → hapus/edit rusak. 
- `notes` private. 
- tanpa login → `unauthenticated`. 

---

### Task 1: Navbar restruktur
**Files:** Modify `apps/web/src/components/nav-bar.tsx`. **Test:** `apps/web/tests/nav-bar.test.ts`.
- [ ] test expects links `/account`, not `/books` Daftar... (update). Render `BookRate`,`My Akun`,`Logout`. 
- [ ] implement LINKS minimal. commit.

### Task 2: `/account` profil
**Files:** Create `apps/web/app/account/page.tsx`. 
- [ ] server, `getUserClaims`; render sections: Riwayat dibaca (`FINISHED`/`READING`), Rating & Ulasan kamu (`reviews.user_id`), Favorit (`book_favorites`), Book List (`library_entries WANT_TO_READ` + `/books/lists`), + goals/quotes. 

### Task 3: `book_favorites`
**Files:** Modify `packages/db/schema.prisma`; create `apps/web/app/books/[id]/favorite-actions.ts`. **Test:** `apps/web/tests/favorite.test.ts`. 
- [ ] `model book_favorites { user_id book_id created_at @@id([user_id,book_id]) }`. 
- [ ] SQL `GRANT SELECT,INSERT,DELETE ON public.book_favorites TO authenticated` + RLS own + table. (DB apply manual/note.) 
- [ ] `toggleFavorite(bookId)`. 

### Task 4: `/books/[id]` rating + favorit
- [ ] keep rating; add Favorit toggle. 

### Task 5: Beranda booming + recommend
- [ ] `/` Most Popular + Recommend sections. 

### Task 6: fix edit/hapus `public.books`
- [ ] choice: remove edit/hapus UI OR `GRANT UPDATE/DELETE + policy`. 

## Self-Review
Spec covered. Favorit (a). Rating retained. insert-only + notes + RLS. 
