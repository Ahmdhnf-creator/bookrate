# SCHEMA STATE — status penerapan skrip (pengganti migration tracking)

> Catatan: skrip direvisi pasca-audit keamanan 2026-11-08 **sebelum aplikasi pertama** (belum ada baris `applied`).
>
> Catatan ADR 0002 (2026-11-15): struktur yang didukung Prisma beralih ke **Prisma Migrate**; tabel di bawah tetap status skrip SQL untuk objek keamanan/objek khusus. **Riwayat migrasi Prisma (`prisma_migrations`) dilacak terpisah** dan dicatat di sini setelah baseline disetujui. Isi database hosted **belum diverifikasi** — jangan menganggap kosong.

Workflow: jalankan skrip urut 001→007 via Supabase Dashboard SQL Editor, lalu tandai di sini.
Kolom `applied` = skrip sukses dijalankan; `verified` = blok `-- VERIFY`/tes lolos.

| Skrip | applied (tanggal) | verified (tanggal) | Catatan |
|---|---|---|---|
| 001_enums.sql | 2026-11-27 | 2026-11-27 | applied; 4 enum (activity_type, library_visibility, notification_type, reading_status) |
| 002_identity_books.sql | 2026-11-27 | 2026-11-27 | applied; RLS + grants + signup trigger; `set_updated_at`/`handle_new_user` `search_path=''` |
| 003_library.sql | 2026-11-27 | 2026-11-27 | applied; `library_entry_notes` SECURITY DEFINER `search_path=''` |
| 004_reviews_social.sql | 2026-11-27 | 2026-11-27 | applied; `follows_insert_own` & `reviews_update_own` (drop+recreate); views `security_invoker=true` |
| 005_activity_notifications.sql | 2026-11-27 | 2026-11-27 | applied; `trg_library_activity` V08 fix; 5 `trg_*` `search_path=''` |
| 006_negative_tests.sql | 2026-11-27 | 2026-11-27 | applied; **70/76** lulus; sisa 6: A16,A17,A18,A19,P05 (A16 `42501` akar),S01; tanpa residu (`006_cleanup`+`rollback`); restructure tanpa `_t006_ids` |
| 007_verify_schema.sql | 2026-11-27 | 2026-11-27 | **VERIFY SCHEMA: ALL 31 CHECKS PASSED** |

## Log perubahan manual (jangan ada — hanya untuk catatan insidental)

| Tanggal | Oleh | Perubahan di luar skrip | Tindak lanjut |
|---|---|---|---|
| — | — | — | — |

## Gate V2 (Execution Task 2 selesai)

- [x] 001–005 applied; 007 verified.
- [x] 007: `VERIFY SCHEMA: ALL 31 CHECKS PASSED`.
- [ ] 006 applied; **70/76** — sisa A16,A17,A18,A19,P05 (akar A16 `42501` reviews_update_own padahal grant+policy benar),S01. **Gate V2 BELUM lengkap.**
- [ ] **Dilaporkan ke pengguna; Execution 3 belum dimulai** (roadmap: tanpa V2 tidak dimulai).
