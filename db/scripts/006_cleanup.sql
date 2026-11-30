-- Bersihkan residu test 006 yang tidak ter-rollback (mis. dari run debug sebelumnya).
-- Jalankan sekali sebelum ulang 006. Aman jika tidak ada apa-apa.
begin;

-- fixture book 't006-%' + dependensinya (urutan hapus: anak dulu)
delete from public.likes
  where review_id in (select id from public.reviews
                      where book_id in (select id from public.books where google_books_id like 't006-%'));
delete from public.comments
  where review_id in (select id from public.reviews
                      where book_id in (select id from public.books where google_books_id like 't006-%'));
delete from public.reviews
  where book_id in (select id from public.books where google_books_id like 't006-%');
delete from public.library_entries
  where book_id in (select id from public.books where google_books_id like 't006-%');
delete from public.activities
  where book_id in (select id from public.books where google_books_id like 't006-%');
delete from public.books where google_books_id like 't006-%';

drop table if exists public._t006_results;
drop table if exists public._t006_ids;
drop function if exists public._t006_record(text, boolean, text);
drop function if exists public._t006_expect_true(text, text);
drop function if exists public._t006_expect_fail(text, text);
drop function if exists public._t006_expect_fail_42501(text, text);
drop function if exists public._t006_expect_fail_23505(text, text);
drop function if exists public._t006_expect_fail_23514(text, text);
drop function if exists public._t006_expect_pass(text, text);
drop function if exists public._t006_expect_0rows(text, text);

commit;
