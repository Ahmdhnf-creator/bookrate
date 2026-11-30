# Hapus ulasan sendiri (soft-delete) — design

## Intent & why
Pengguna bisa menarik ulasannya sendiri. Saat ini app BookRate **tidak punya** aksi hapus ulasan (hanya hapus komentar & hapus like). Semuanya memakai fungsi DB `public.soft_delete_review(uuid)` (migration `012`, owner postgres, `SECURITY DEFINER`, ownership check `user_id = auth.uid()`, `search_path` kosong, grant ke `authenticated`, revoke `anon`) yang baru dibuat + divalidasi Gate V2 `006` A16→A17→A18→P05.

## Approaches
1. **A (dipilih):** server action `deleteReview` → `soft_delete_review` RPC + `router.refresh()`.
2. B: raw `tx.reviews.updateMany(...deleted_at...)` — ❌ mustahil di PostgreSQL 17 (SELECT policy `deleted_at IS NULL` di-*check* ke baris baru UPDATE → `42501`; dibuktikan empiris + dokumen Table 308).
3. C: hard delete `tx.reviews.delete` — ❌ tanpa grant/policy `DELETE` (`007` check #30), hilangnya history + like/komentar.

## Goals / non-goals / anti-goals
- Goal: pemilik menarik ulasannya; konsisten dengan keamanan DB; tak perlu perubahan skema.
- Non-goal: hapus permanen; menghapus ulasan orang lain; admin.
- Anti-goal: `queryRawUnsafe`+`returning`, raw UPDATE, hard delete, hilangnya `soft_delete_review`.

## Constraints
Next.js 16 (`'use server'`, named actions, call in `useTransition`; re-render setelah `revalidatePath`/server action); Prisma `$executeRawUnsafe` untuk `void`; **tidak** mengubah `ReviewsSection` props; `public.reviews` tanpa `DELETE`; `reviews_select_active` `deleted_at IS NULL`.

## What gets built (small change)
1. `apps/web/app/books/[id]/review-actions.ts`: `deleteReview(reviewId: string): Promise<{status:'deleted'|'unauthenticated'}>`; `getUserClaims`; `withUserContext(claims, tx => tx.$executeRawUnsafe('select public.soft_delete_review($1::uuid)', reviewId))`. Keamanan di DB; tak perlu cek pemilik di JS.
2. `apps/web/app/books/[id]/reviews-section.tsx`: `useRouter`; pemilik `me === review.user_id` → tombol **hapus ulasan**; `disabled={pending}`; `start(async () => { if ((await deleteReview(review.id)).status === 'deleted') router.refresh() })`.
3. Test `apps/web/tests/delete-review.test.ts` (bun test, source-scan; **red→green** TDD).
4. Verifikasi `bun run lint` + `typecheck` + `test`; `git checkout -- apps/web/next-env.d.ts`; tree bersih.

## Left to builder
Pemilihan label tombol, konfirmasi hapus (opsional), styling konsisten. Tidak mengubah revalidatePath vs router.refresh selama re-render menghapus ulasan.
