-- Выполните этот SQL в Supabase → SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.performances (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  genre text not null default 'Драма',
  age text not null default '12+',
  duration text not null default '2 ч',
  date text not null default 'Дата уточняется',
  time text not null default '19:00',
  price integer not null default 1200,
  image text,
  description text,
  featured boolean default false,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  performance_id uuid references public.performances(id) on delete set null,
  seats integer not null default 1 check (seats between 1 and 8),
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.performances enable row level security;
alter table public.bookings enable row level security;

-- Публично читать афишу можно всем.
create policy "Public can read performances" on public.performances
for select using (true);

-- Только авторизованные сотрудники управляют афишей.
create policy "Staff can insert performances" on public.performances
for insert to authenticated with check (true);
create policy "Staff can update performances" on public.performances
for update to authenticated using (true) with check (true);
create policy "Staff can delete performances" on public.performances
for delete to authenticated using (true);

-- Гости могут отправлять заявки; читать и управлять ими могут только сотрудники.
create policy "Visitors can create bookings" on public.bookings
for insert with check (true);
create policy "Staff can read bookings" on public.bookings
for select to authenticated using (true);
create policy "Staff can update bookings" on public.bookings
for update to authenticated using (true) with check (true);
create policy "Staff can delete bookings" on public.bookings
for delete to authenticated using (true);

-- Создайте пользователя администратора вручную в Supabase → Authentication → Users.
