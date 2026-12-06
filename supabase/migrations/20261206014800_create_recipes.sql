-- Área pessoal do Pizzabronz.
-- Rode este arquivo uma vez no SQL Editor do projeto.
-- A calculadora pública não usa esta tabela.

create table public.recipes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  notes text,
  inputs jsonb not null,
  created_at timestamptz not null default now(),
  constraint recipes_name_ok check (char_length(btrim(name)) between 1 and 80),
  constraint recipes_notes_ok check (notes is null or char_length(notes) <= 2000),
  constraint recipes_inputs_objeto check (jsonb_typeof(inputs) = 'object'),
  constraint recipes_inputs_tamanho check (octet_length(inputs::text) <= 12000)
);

comment on table public.recipes is
  'Massas salvas da área pessoal. Cada linha pertence ao usuário em user_id.';

create index recipes_user_created_idx
  on public.recipes (user_id, created_at desc);

alter table public.recipes enable row level security;

revoke all on table public.recipes from public, anon;
revoke all on sequence public.recipes_id_seq from public, anon;

grant select, insert, update, delete on table public.recipes to authenticated;
grant usage, select on sequence public.recipes_id_seq to authenticated;

-- O painel do Supabase usa service_role. A chave não vai para o site.
grant select, insert, update, delete on table public.recipes to service_role;
grant usage, select on sequence public.recipes_id_seq to service_role;

create policy recipes_select_own
  on public.recipes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy recipes_insert_own
  on public.recipes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy recipes_update_own
  on public.recipes
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy recipes_delete_own
  on public.recipes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
