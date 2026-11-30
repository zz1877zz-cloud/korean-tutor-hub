-- Approved by 승현 on 2026-11-30 and applied to the live database.
-- Adds an in-app decision reason for tutor applications, and optional lesson slots.
-- Existing booking and application policies are left in place.
-- Trigger functions stay in public for the trigger, and execute is revoked from API roles.

alter table public.tutor_applications
  add column if not exists decision_reason text;

alter table public.bookings
  add column if not exists slot_id uuid;

create table if not exists public.tutor_slots (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.tutors (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'held', 'booked', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint tutor_slots_time check (ends_at > starts_at)
);

alter table public.bookings
  drop constraint if exists bookings_slot_id_fkey;

alter table public.bookings
  add constraint bookings_slot_id_fkey
  foreign key (slot_id) references public.tutor_slots (id) on delete set null;

alter table public.tutor_slots enable row level security;

drop policy if exists "tutors manage own slots" on public.tutor_slots;
create policy "tutors manage own slots"
on public.tutor_slots
for all
to authenticated
using (
  exists (
    select 1 from public.tutors t
    where t.id = tutor_id and t.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.tutors t
    where t.id = tutor_id and t.user_id = (select auth.uid())
  )
);

drop policy if exists "read open slots of active tutors" on public.tutor_slots;
create policy "read open slots of active tutors"
on public.tutor_slots
for select
to authenticated
using (
  status = 'open'
  and starts_at > now()
  and exists (
    select 1 from public.tutors t
    where t.id = tutor_id and t.is_active = true
  )
);

create or replace function public.hold_slot_on_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.slot_id is null then
    return new;
  end if;

  if new.student_id is distinct from (select auth.uid()) then
    raise exception 'slot booking must be the signed-in student';
  end if;

  update public.tutor_slots
  set status = 'held'
  where id = new.slot_id
    and tutor_id = new.tutor_id
    and status = 'open'
    and starts_at > now();

  if not found then
    raise exception 'slot is not open';
  end if;

  return new;
end;
$$;

drop trigger if exists hold_slot_on_booking on public.bookings;
create trigger hold_slot_on_booking
before insert on public.bookings
for each row
execute function public.hold_slot_on_booking();

create or replace function public.sync_slot_from_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.slot_id is null then
    return new;
  end if;

  if new.status = 'confirmed' then
    update public.tutor_slots set status = 'booked' where id = new.slot_id;
  elsif new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    update public.tutor_slots
    set status = 'open'
    where id = new.slot_id and status in ('held', 'booked');
  elsif new.status = 'completed' then
    update public.tutor_slots set status = 'booked' where id = new.slot_id;
  end if;

  return new;
end;
$$;

drop trigger if exists sync_slot_from_booking on public.bookings;
create trigger sync_slot_from_booking
after update of status on public.bookings
for each row
execute function public.sync_slot_from_booking();

revoke all on function public.hold_slot_on_booking() from public, anon, authenticated;
revoke all on function public.sync_slot_from_booking() from public, anon, authenticated;
