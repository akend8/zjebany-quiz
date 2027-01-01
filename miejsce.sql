-- Mocny Wieczór: miejsce na pliki. Wklej całość w Supabase, SQL Editor, kliknij Run.
-- Pozwala Twojemu kontu zobaczyć listę plików i ich rozmiary. Niczego nie kasuje i nie zmienia w pytaniach.
do $f$ begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'zalogowany widzi') then
    create policy "zalogowany widzi" on storage.objects for select to authenticated using (bucket_id = 'images');
  end if;
end $f$;
select 'Gotowe! Wróć do edytora i kliknij „Sprawdź”' as "Mocny Wieczór";
