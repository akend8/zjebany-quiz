-- Mocny Wieczór: licznik pobierania. Wklej całość w Supabase, SQL Editor, kliknij Run.
-- Niczego nie kasuje i nie zmienia w pytaniach. Klucz wpisuje się potem w edytorze, nie tutaj.
create extension if not exists http with schema extensions;
create extension if not exists supabase_vault;

create or replace function public.zq_limit_ustaw(p_klucz text, p_org text)
returns text language plpgsql security definer set search_path = pg_catalog, extensions as $f$
declare k text := btrim(coalesce(p_klucz, '')); o text := lower(btrim(coalesce(p_org, ''))); s text; i uuid;
begin
  if k <> '' or o <> '' then
    if k !~ '^sbp_[A-Za-z0-9_]{20,200}$' then return 'zly_klucz'; end if;
    if o !~ '^[a-z0-9-]{3,64}$' then return 'zly_link'; end if;
  end if;
  s := jsonb_build_object('k', k, 'o', o)::text;
  select id into i from vault.secrets where name = 'zq_limit';
  if i is null then perform vault.create_secret(s, 'zq_limit', 'Mocny Wieczór: licznik pobierania');
  else perform vault.update_secret(i, s); end if;
  return 'ok';
end $f$;

create or replace function public.zq_limit(p_miernik text default null, p_od timestamptz default null, p_do timestamptz default null)
returns jsonb language plpgsql security definer set search_path = pg_catalog, extensions as $f$
declare s jsonb; u text := 'https://api.supabase.com/v2/'; r extensions.http_response;
  d timestamptz := least(coalesce(p_do, now()), now() + interval '1 hour');
  f text := 'YYYY-MM-DD"T"HH24:MI:SS"Z"';
begin
  select decrypted_secret::jsonb into s from vault.decrypted_secrets where name = 'zq_limit';
  if coalesce(s->>'k', '') = '' then return jsonb_build_object('blad', 'brak_klucza'); end if;
  if p_miernik is null then u := u || 'public/usage-meter-catalog';
  elsif p_miernik ~ '^[a-z0-9_]{2,40}$' then
    u := u || 'organizations/' || (s->>'o') || '/usage/meters/' || p_miernik
      || '?start_at=' || to_char(greatest(coalesce(p_od, d - interval '30 days'), d - interval '59 days') at time zone 'UTC', f)
      || '&end_at=' || to_char(d at time zone 'UTC', f);
  else return jsonb_build_object('blad', 'miernik'); end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '6000');
  r := extensions.http(row('GET', u, array[extensions.http_header('Authorization', 'Bearer ' || (s->>'k'))], null, null)::extensions.http_request);
  return jsonb_build_object('status', r.status, 'dane', case when r.status = 200 then r.content::jsonb end,
    'opis', case when r.status <> 200 then left(r.content, 300) end);
exception when others then
  return jsonb_build_object('blad', 'siec', 'opis', left(replace(sqlerrm, coalesce(s->>'k', '?'), '***'), 200));
end $f$;

revoke all on function public.zq_limit_ustaw(text, text) from public, anon;
revoke all on function public.zq_limit(text, timestamptz, timestamptz) from public, anon;
grant execute on function public.zq_limit_ustaw(text, text) to authenticated;
grant execute on function public.zq_limit(text, timestamptz, timestamptz) to authenticated;
notify pgrst, 'reload schema';
select 'Gotowe! Wróć do edytora i kliknij „Dalej”' as "Mocny Wieczór";
