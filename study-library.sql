-- Additive Supabase migration. Apply through the owner's SQL editor.
-- Only the database owner edits lessons. No public write policy.
create table public.study_materials (
  slug text primary key check (slug ~ '^[a-z][a-z0-9-]{1,60}$'),
  exam text not null, branch text not null, subject text not null,
  chapter text not null, topic text not null,
  material_type text not null check (material_type in
    ('Notes','Formula','Worked example','Practice','Revision','PDF')),
  body text not null check (length(trim(body)) > 0),
  source_url text, pdf_url text, attribution text, permission text,
  reviewed_at timestamptz,
  published_at timestamptz,
  check (length(trim(exam))>0 and length(trim(branch))>0 and length(trim(subject))>0
    and length(trim(chapter))>0 and length(trim(topic))>0),
  check (source_url is null or source_url like 'https://%'),
  check (published_at is null or reviewed_at <= published_at and reviewed_at is not null),
  check (material_type <> 'PDF' or pdf_url is not null),
  check (pdf_url is null or (pdf_url like 'https://%' and
    nullif(trim(permission),'') is not null and nullif(trim(attribution),'') is not null))
);
alter table public.study_materials enable row level security;
revoke all on public.study_materials from anon, authenticated;
grant select on public.study_materials to anon, authenticated;
create policy read_published_materials on public.study_materials for select
  using (published_at <= now() and reviewed_at is not null);

-- Separate editorial snapshot. Import only trusted local source through the owner role.
-- Never render source_html from remote rows as executable markup.
create table public.editorial_catalog (
  kind text not null check (kind in ('lesson','question','assessment','pyq')),
  key text not null check (length(trim(key)) > 0),
  exam text not null, subject text not null, topic text not null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  reviewed_at timestamptz, published_at timestamptz,
  primary key (kind,key),
  check (kind <> 'pyq' or (payload ?& array['source','permission'] and
    coalesce(payload->>'source','') like 'https://%' and coalesce(payload->>'permission','')='link only')),
  check (published_at is null or (reviewed_at is not null and reviewed_at <= published_at))
);
create index editorial_catalog_page on public.editorial_catalog (kind,exam,subject,key);
create index editorial_search on public.editorial_catalog using gin
  (to_tsvector('simple', exam || ' ' || subject || ' ' || topic));
create index editorial_subject on public.editorial_catalog (exam,subject,topic);
alter table public.editorial_catalog enable row level security;
revoke all on public.editorial_catalog from anon,authenticated;
grant select on public.editorial_catalog to anon,authenticated;
create policy visible_catalog on public.editorial_catalog for select
  using (published_at <= now() and reviewed_at is not null);
create function public.stage_catalog(items jsonb) returns void
language sql security invoker set search_path = '' as $$
  insert into public.editorial_catalog(kind,key,exam,subject,topic,payload)
  select kind,key,exam,subject,topic,payload from jsonb_to_recordset(items)
    as x(kind text,key text,exam text,subject text,topic text,payload jsonb)
  on conflict(kind,key) do update set exam=excluded.exam, subject=excluded.subject,
    topic=excluded.topic, payload=excluded.payload, reviewed_at=null, published_at=null
  where (editorial_catalog.exam, editorial_catalog.subject, editorial_catalog.topic, editorial_catalog.payload)
    is distinct from (excluded.exam, excluded.subject, excluded.topic, excluded.payload);
$$;
revoke execute on function public.stage_catalog(jsonb) from public,anon,authenticated;
