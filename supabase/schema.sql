-- NEWS NGO admin database. Safe to re-run: `npm run db:migrate`.
--
-- Every table has Row Level Security on and no policies, so the public anon key
-- cannot read or write anything. Only the server (service role key) touches data.

-- ───────────────────────── Admin (single row) ─────────────────────────
create table if not exists public.admin (
  id smallint primary key default 1 check (id = 1),
  email text not null,
  password_hash text not null,
  -- Sessions issued before this moment are rejected, so a password change logs out every device.
  password_changed_at timestamptz not null default now()
);

-- Failed logins per IP, for the login rate limit.
create table if not exists public.login_attempts (
  ip text primary key,
  failed_count int not null default 0,
  first_failed_at timestamptz not null default now()
);

-- ───────────────────────── Donations ─────────────────────────
create table if not exists public.donations (
  id bigint generated always as identity primary key,
  receipt_no text not null unique,
  donor_name text not null,
  phone text,
  email text,
  pan text,
  address text,
  amount numeric(12, 2) not null check (amount > 0),
  donated_on date not null default current_date,
  mode text not null check (mode in ('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'CSR')),
  reference_no text,
  program text not null default 'general',
  notes text,
  proof_file_id text,
  proof_file_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists donations_donated_on_idx on public.donations (donated_on desc);

-- One running counter per financial year (April to March), e.g. '2026-27'.
create table if not exists public.receipt_counters (
  fy text primary key,
  last_no int not null default 0
);

-- Gives every new donation the next receipt number of its financial year,
-- e.g. NEWS/2026-27/0001. Runs inside the insert, so numbers never skip or repeat.
create or replace function public.assign_receipt_no()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  start_year int;
  fy text;
  n int;
begin
  if new.receipt_no is not null and new.receipt_no <> '' then
    return new;
  end if;
  start_year := extract(year from new.donated_on)::int
    - case when extract(month from new.donated_on) < 4 then 1 else 0 end;
  fy := start_year::text || '-' || lpad(((start_year + 1) % 100)::text, 2, '0');
  insert into receipt_counters (fy, last_no) values (fy, 1)
    on conflict on constraint receipt_counters_pkey
    do update set last_no = receipt_counters.last_no + 1
    returning last_no into n;
  new.receipt_no := 'NEWS/' || fy || '/' || lpad(n::text, 4, '0');
  return new;
end
$$;

drop trigger if exists donations_assign_receipt_no on public.donations;
create trigger donations_assign_receipt_no
  before insert on public.donations
  for each row execute function public.assign_receipt_no();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

drop trigger if exists donations_touch_updated_at on public.donations;
create trigger donations_touch_updated_at
  before update on public.donations
  for each row execute function public.touch_updated_at();

-- ───────────────────────── Website content ─────────────────────────
-- Every photo column holds the same JSON shape:
--   { "fileId", "src", "width", "height", "blurDataURL", "blurWidth", "blurHeight" }
-- (src is the public ImageKit URL; the rest lets next/image size it and show a blur placeholder.)

create table if not exists public.gallery (
  id bigint generated always as identity primary key,
  photo jsonb not null,
  caption text not null,
  category text not null check (category in ('Skills', 'Women', 'Education', 'Health', 'Environment', 'Events')),
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists gallery_order_idx on public.gallery (sort_order, id);

-- The five programmes. Slugs are the public URLs (/programs/<slug>) and `key` picks the icon,
-- so both are fixed; everything else is editable.
create table if not exists public.programs (
  slug text primary key,
  key text not null unique,
  sort_order int not null default 0,
  title text not null,
  short text not null,
  tagline text not null,
  accent text not null check (accent in ('blue', 'orange', 'green', 'rose', 'emerald')),
  gallery_cat text not null,
  cover jsonb not null,
  images jsonb not null default '[]',
  paragraphs text[] not null default '{}',
  list_title text not null default '',
  list text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- Programme extras (safe to re-run): an icon picked from a list, a visible/hidden flag, and the
-- gallery category becomes optional. The old fixed `key` column is no longer used.
alter table public.programs add column if not exists icon text;
alter table public.programs add column if not exists published boolean not null default true;
alter table public.programs alter column gallery_cat drop not null;
alter table public.programs alter column key drop not null;
alter table public.programs drop constraint if exists programs_key_key;
update public.programs
  set icon = case key
    when 'skills' then 'laptop'
    when 'women' then 'user-round'
    when 'remedial' then 'book-open'
    when 'health' then 'heart-pulse'
    when 'env' then 'sprout'
    else 'sparkles'
  end
  where icon is null;
alter table public.programs alter column icon set default 'sparkles';
alter table public.programs alter column icon set not null;

-- Gallery categories are managed from the admin instead of being fixed in the code.
create table if not exists public.gallery_categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  sort_order int not null default 0
);
alter table public.gallery drop constraint if exists gallery_category_check;
-- The launch categories, added only while the table is still empty.
insert into public.gallery_categories (name, sort_order)
  select v.name, v.ord
  from (values ('Skills', 0), ('Women', 1), ('Education', 2), ('Health', 3), ('Environment', 4), ('Events', 5)) as v(name, ord)
  where not exists (select 1 from public.gallery_categories);

-- Fixed photo slots on the website (hero, banners, section backgrounds…).
create table if not exists public.site_photos (
  slot text primary key,
  photo jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.partners (
  id bigint generated always as identity primary key,
  name text not null,
  logo jsonb not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Organisation details (single row): contacts, offices, registrations.
create table if not exists public.settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Landing page texts (single row). Only sections the admin has saved are stored; anything
-- missing falls back to the original wording in src/lib/landing.ts.
create table if not exists public.landing_content (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Enquiries (contact form) ─────────────────────────
create table if not exists public.enquiries (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  email text,
  topic text not null,
  message text not null,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  notes text,
  ip text,
  created_at timestamptz not null default now()
);
create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);

-- ───────────────────────── Careers ─────────────────────────
-- Openings shown on /careers, managed from the admin.
create table if not exists public.careers (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('Job', 'Volunteer')),
  title text not null,
  location text not null default '',
  commitment text not null default '',
  description text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists careers_created_at_idx on public.careers (created_at desc);

-- Applications from the /careers form. The resume is a private ImageKit file (max 1 MB);
-- the opening's title is copied in so the application still makes sense if the opening is deleted.
create table if not exists public.career_applications (
  id bigint generated always as identity primary key,
  career_id bigint references public.careers (id) on delete set null,
  career_title text not null,
  kind text not null check (kind in ('Job', 'Volunteer', 'General')),
  name text not null,
  phone text not null,
  email text,
  message text,
  resume_file_id text,
  resume_file_path text,
  resume_name text,
  status text not null default 'New' check (status in ('New', 'Shortlisted', 'Selected', 'Rejected')),
  notes text,
  ip text,
  created_at timestamptz not null default now()
);
create index if not exists career_applications_created_at_idx on public.career_applications (created_at desc);

-- ───────────────────────── Blogs ─────────────────────────
-- Posts on /blog. `body` is plain text: paragraphs split by an empty line, "## " starts a heading,
-- and a line "[photo 2]" places the second photo of `images` there.
create table if not exists public.blogs (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  cover jsonb not null,
  body text not null default '',
  images jsonb not null default '[]',
  published boolean not null default false,
  published_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blogs_published_on_idx on public.blogs (published_on desc, id desc);

-- ───────────────────────── Policy & Compliance ─────────────────────────
-- Certificates (with an image) and written policies shown on /compliance.
create table if not exists public.compliance_docs (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('certificate', 'policy')),
  title text not null,
  details text not null default '',
  photo jsonb,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- True while any content row still points at this ImageKit file, so a photo shared by
-- several places (e.g. a gallery photo also used as a banner) is only deleted when the last use goes.
create or replace function public.file_in_use(fid text)
returns boolean
language sql
stable
set search_path = public
as $$
  select exists (select 1 from gallery where photo->>'fileId' = fid)
      or exists (select 1 from programs where cover->>'fileId' = fid or images @> jsonb_build_array(jsonb_build_object('fileId', fid)))
      or exists (select 1 from site_photos where photo->>'fileId' = fid)
      or exists (select 1 from partners where logo->>'fileId' = fid)
      or exists (select 1 from compliance_docs where photo->>'fileId' = fid)
      or exists (select 1 from blogs where cover->>'fileId' = fid or images @> jsonb_build_array(jsonb_build_object('fileId', fid)))
$$;

-- ───────────────────────── Lock everything down ─────────────────────────
alter table public.admin enable row level security;
alter table public.login_attempts enable row level security;
alter table public.donations enable row level security;
alter table public.receipt_counters enable row level security;
alter table public.gallery enable row level security;
alter table public.programs enable row level security;
alter table public.site_photos enable row level security;
alter table public.partners enable row level security;
alter table public.settings enable row level security;
alter table public.enquiries enable row level security;
alter table public.landing_content enable row level security;
alter table public.gallery_categories enable row level security;
alter table public.careers enable row level security;
alter table public.career_applications enable row level security;
alter table public.blogs enable row level security;
alter table public.compliance_docs enable row level security;

revoke all on public.admin, public.login_attempts, public.donations, public.receipt_counters,
  public.gallery, public.programs, public.site_photos, public.partners, public.settings, public.enquiries,
  public.landing_content, public.gallery_categories, public.careers, public.career_applications, public.blogs,
  public.compliance_docs
  from anon, authenticated;
revoke execute on function public.assign_receipt_no(), public.touch_updated_at(), public.file_in_use(text)
  from public, anon, authenticated;
grant execute on function public.file_in_use(text) to service_role;

-- The server talks to the database with the service role key; give it the access it needs
-- (newer Supabase projects don't grant API roles access to new tables automatically).
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
