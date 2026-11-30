# Hapus ulasan sendiri (soft-delete) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pemilik ulasan bisa menarik ulasannya sendiri via tombol "hapus ulasan" → soft-delete di DB (`public.soft_delete_review`).

**Architecture:** Tambah named `'use server'` action `deleteReview` di `review-actions.ts` yang memanggil fungsi `SECURITY DEFINER` `soft_delete_review` lewat Prisma `$executeRawUnsafe` dalam `withUserContext`; client `reviews-section.tsx` menambah tombol hanya-pemilik + `router.refresh()`. Keamanan di DB (ownership + RLS), bukan di JS.

**Tech Stack:** Next.js 16, React `useTransition`, Prisma 7 `$executeRawUnsafe`, Supabase Postgres RLS + `soft_delete_review` (migration 012), `bun test`.

**Spec:** `docs/superpowers/specs/2026-11-30-hapus-ulasan-design.md`

## Global Constraints

- `apps/web` AGENTS.md Next16: named `'use server'` actions; `await params`; tidak ada inline `form action={async}`; baca docs Next dalam `apps/web/node_modules/next/dist/docs`.
- `public.reviews` **tanpa grant/policy `DELETE`** (Gate V2 `007` check #30); hapus = **soft-delete** (`deleted_at`), `reviews_select_active` `deleted_at IS NULL`.
- Prisma `soft_delete_review` `returns void` → **`$executeRawUnsafe`, BUKAN `$queryRawUnsafe`** (void deserialize error, dibuktikan).
- Keamanan di DB `soft_delete_review(uuid)`: `SECURITY DEFINER`, owner `postgres`, `set search_path = ''`, `user_id = (select auth.uid())`, `deleted_at IS NULL`, `revoke anon/public`, `grant execute authenticated`. **Tidak** memakai raw `update reviews set deleted_at` (mustahil PG17).
- **Tidak** ubah `ReviewsSection` props (`reviews`, `me`); query ulasan sudah `where: { deleted_at: null }`.
- Verifikasi native Windows: `bun run lint` + `bun run typecheck` + `bun run test`; `git checkout -- apps/web/next-env.d.ts`; tree bersih. Tidak commit rahasia.
- Indonesia user; style kalem; test repo = `bun test`, sumber-scan seperti `comment-actions.test.ts`.
- **TDD red→green** (`superpowers:test-driven-development`): test dulu, lihat gagal, implementasi minimal, lihat lulus.

## Review Focus

1. **Pemilik vs orang lain:** tombol hapus ulasan hanya `me === review.user_id`; server tetap aman karena `soft_delete_review` menolak non-pemilik (0 baris) — test source-scan + (di praktik) `006` P05. Input: panggil `deleteReview` dengan id orang lain → tidak bisa menghapus.
2. **Tidak login:** `getUserClaims()` null → `{status:'unauthenticated'}`; tidak ada panggilan DB; tak bisa soft-delete.
3. **Review sudah terhapus / tak ada:** `soft_delete_review` hanya `where deleted_at is null` + `id` → 0 baris; action tetap mengembalikan `deleted`; refresh tak menampilkan ulasan. Tidak error.
4. **Prisma void:** salah pakai `$queryRawUnsafe` akan `P2010 void`; test mengunci `$executeRawUnsafe`. (Input/runtime tidak salah pilih fungsi.)
5. **Re-render setelah hapus:** `router.refresh()` setelah `status==='deleted'`; query `deleted_at:null` menghilangkan ulasan; tanpa itu UI basi. Cek `router.refresh()` dipanggil kondisional.

---

## File Structure

- **Modify** `apps/web/app/books/[id]/review-actions.ts`: tambah `deleteReview` (named `'use server'`, pola `deleteComment`).
- **Modify** `apps/web/app/books/[id]/reviews-section.tsx`: `useRouter` + tombol hapus ulasan pemilik + `pending` disable.
- **Create** `apps/web/tests/delete-review.test.ts`: `bun test` source-scan (pola `comment-actions.test.ts`).

Tak ada file baru produk; tak mengubah props `ReviewsSection`; tak mengubah skema/migration (sudah ada `012`).

---

### Task 1: Server action `deleteReview`

**Files:**
- Modify: `apps/web/app/books/[id]/review-actions.ts`
- Test: `apps/web/tests/delete-review.test.ts`

**Interfaces:**
- Consumes: `getUserClaims()` dari `'../../../src/lib/supabase'` (sudah diimport di file); `withUserContext(claims, fn)` dari `@bookrate/db` (sudah diimport).
- Produces: `deleteReview(reviewId: string): Promise<{ status: 'deleted' | 'unauthenticated' }>`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const actions = readFileSync(new URL('../app/books/[id]/review-actions.ts', import.meta.url), 'utf8')

test('deleteReview: hapus ulasan sendiri via soft_delete_review', () => {
  expect(actions).toContain('deleteReview')
  expect(actions).toContain('soft_delete_review')
  expect(actions).toContain('withUserContext')
  expect(actions).toContain('getUserClaims')
  expect(actions).toContain('unauthenticated')
  expect(actions).toContain('deleted')
})

test('deleteReview: Prisma $executeRawUnsafe untuk void (bukan queryRawUnsafe + returning)', () => {
  expect(actions).toContain('$executeRawUnsafe')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test apps/web/tests/delete-review.test.ts` (native Windows via `powershell.exe` + `bun.exe run test` from repo root; or `cd apps/web; bun test tests/delete-review.test.ts --env-file=.env.local`).
Expected: FAIL — `deleteReview` / `soft_delete_review` tidak ada di `review-actions.ts`.

- [ ] **Step 3: Implement `deleteReview` in `apps/web/app/books/[id]/review-actions.ts`**

Named `'use server'` (file sudah `'use server'`). Pola `deleteComment`. Signature `deleteReview(reviewId: string): Promise<{ status: 'deleted' | 'unauthenticated' }>`. `const claims = await getUserClaims(); if (!claims) return { status: 'unauthenticated' }`. `await withUserContext(claims, async (tx) => { await tx.$executeRawUnsafe('select public.soft_delete_review($1::uuid)', reviewId) })`. `return { status: 'deleted' }`. Tidak perlu cek pemilik di JS; tak perlu `revalidatePath` (client `router.refresh()`).

- [ ] **Step 4: Run test to verify it passes**

Run: sama. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/books/[id]/review-actions.ts apps/web/tests/delete-review.test.ts
git commit -m "feat(web): deleteReview action via soft_delete_review"
```

---

### Task 2: Tombol hapus ulasan (pemilik) + refresh

**Files:**
- Modify: `apps/web/app/books/[id]/reviews-section.tsx`
- Test: `apps/web/tests/delete-review.test.ts` (tambah test kedua)

**Interfaces:**
- Consumes: `deleteReview` dari Task 1; `useRouter` `next/navigation`.
- Produces: tak ada eksport baru; `ReviewCard` props tak berubah.

- [ ] **Step 1: Write the failing test**

```ts
const section = readFileSync(new URL('../app/books/[id]/reviews-section.tsx', import.meta.url), 'utf8')

test('reviews-section: tombol hapus ulasan hanya pemilik + refresh', () => {
  expect(section).toContain('deleteReview')
  expect(section).toContain('me === review.user_id')
  expect(section).toContain('hapus ulasan')
  expect(section).toContain('router.refresh()')
  expect(section).toContain('useRouter')
  expect(section).toContain("status === 'deleted'")
  expect(section).toContain('disabled={pending}')
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test apps/web/tests/delete-review.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement in `reviews-section.tsx`**

`import { deleteReview } from './review-actions'`; `import { useRouter } from 'next/navigation'`. Di `ReviewCard`: `const router = useRouter()`. Pada pemilik (`me === review.user_id`) tambahkan tombol `"hapus ulasan"`, `type="button"`, `disabled={pending}`, `onClick={() => start(async () => { if ((await deleteReview(review.id)).status === 'deleted') router.refresh() })}`. Style konsisten komentar: `text-xs text-gray-400 hover:text-red-600`. **Tidak** mengubah props.

- [ ] **Step 4: Run test to verify it passes + repo verification**

Run test; then `bun run lint`, `bun run typecheck`, `bun run test`. Expected: PASS / 0 error / 0 fail. `git checkout -- apps/web/next-env.d.ts`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/books/[id]/reviews-section.tsx apps/web/tests/delete-review.test.ts
git checkout -- apps/web/next-env.d.ts
git commit -m "feat(web): tombol hapus ulasan pemilik + refresh"
```

---

## Self-Review (checklist)

1. **Spec coverage:** mekanisme `deleteReview`→`soft_delete_review` (Task 1) ✓; tombol pemilik (Task 2) ✓; soft-delete/history (Global Constraints + migration 012, tidak dibangun ulang) ✓; tidak ubah props ✓; tak mengubah skema ✓; keamanan di DB ✓. Tak ada bagian spec tanpa task.
2. **Step scan:** tiap step satu aksi bisa diverifikasi; tanda tangan + test presisi; tak ada "TBD".
3. **Type consistency:** `deleteReview(reviewId: string): Promise<{status:'deleted'|'unauthenticated'}>` sama di test & implementasi & caller; `review.id` string; `status==='deleted'` cocok. `useRouter`/`router.refresh`.
4. **Review Focus:** 5 butir → tiapnya punya test/penyatuan (lihat atas).
5. **Proportion:** rencana jauh lebih pendek dari kode; sedikit kode.

**Verification Focus:** ulang `bun run lint`, `bun run typecheck`, `bun run test`; `git checkout -- apps/web/next-env.d.ts`; tree bersih.
