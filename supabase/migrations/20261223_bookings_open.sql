-- "Accepting new booking requests" switch for the owner, plus an optional
-- note shown to visitors while requests are closed ({ "en": "...", "uk": "..." }).
-- Additive and idempotent.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'about_content' and column_name = 'bookings_open'
  ) then
    alter table public.about_content add column bookings_open boolean not null default true;
    -- The studio is not taking new clients when this switch is introduced, so
    -- it starts closed. The owner reopens it from the admin. Runs once only.
    update public.about_content set bookings_open = false;
  end if;
end $$;

alter table public.about_content
  add column if not exists bookings_closed_note jsonb not null default '{}'::jsonb;

notify pgrst, 'reload schema';
