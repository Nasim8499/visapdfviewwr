create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create or replace function public.assign_default_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_roles (user_id, role)
  values (new.id, case when lower(new.email) = 'visahobe@gmail.com' then 'admin'::public.app_role else 'user'::public.app_role end)
  on conflict do nothing;
  return new;
end
$$;

create trigger on_auth_user_created_role
after insert on auth.users
for each row execute function public.assign_default_role();

create table public.country_documents (
  id uuid primary key default gen_random_uuid(),
  country_slug text not null,
  title text not null,
  storage_path text not null,
  file_name text not null,
  uploaded_by uuid not null default auth.uid(),
  created_at timestamp with time zone not null default now()
);
grant select on public.country_documents to anon, authenticated;
grant insert, delete on public.country_documents to authenticated;
grant all on public.country_documents to service_role;
alter table public.country_documents enable row level security;
create policy "public read country docs" on public.country_documents for select to anon, authenticated using (true);
create policy "admin insert country docs" on public.country_documents for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "admin delete country docs" on public.country_documents for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy "admin read all cases" on public.applicant_cases for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin insert any case" on public.applicant_cases for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "admin update all cases" on public.applicant_cases for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "admin delete all cases" on public.applicant_cases for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy "admin read all case docs" on public.case_documents for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin insert any case doc" on public.case_documents for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "admin update all case docs" on public.case_documents for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "admin delete all case docs" on public.case_documents for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create policy "public read country-docs bucket" on storage.objects for select to anon, authenticated using (bucket_id = 'country-docs');
create policy "admin write country-docs bucket" on storage.objects for insert to authenticated with check (bucket_id = 'country-docs' and public.has_role(auth.uid(), 'admin'));
create policy "admin delete country-docs bucket" on storage.objects for delete to authenticated using (bucket_id = 'country-docs' and public.has_role(auth.uid(), 'admin'));
create policy "admin read case-docs bucket" on storage.objects for select to authenticated using (bucket_id = 'case-docs' and public.has_role(auth.uid(), 'admin'));