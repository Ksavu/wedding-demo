-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.

create table if not exists weddings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  wedding_date date not null,
  pin text not null,
  couple_code text not null,
  stopped boolean not null default false,
  hidden boolean not null default false,
  social_allowed boolean not null default true,
  photos_privacy text check (photos_privacy in ('us', 'private', 'open')),
  videos_privacy text check (videos_privacy in ('us', 'private', 'open')),
  guests_privacy text check (guests_privacy in ('us', 'private', 'open')),
  promo_ok boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  email text not null,
  frozen boolean not null default false,
  rules_accepted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (wedding_id, email)
);

create table if not exists files (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  guest_id uuid references guests(id) on delete set null,
  owner text not null check (owner in ('studio', 'guest')),
  kind text not null check (kind in ('photo', 'video')),
  name text not null,
  size bigint not null,
  mime text not null,
  key text not null,
  upload_id text,
  status text not null default 'uploading' check (status in ('uploading', 'ready')),
  privacy text check (privacy in ('us', 'private', 'open')),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists files_wedding on files (wedding_id, created_at);

-- What happened: opened, saved, privacy changed, frozen...
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  file_id uuid references files(id) on delete cascade,
  guest_id uuid references guests(id) on delete cascade,
  who text not null,
  what text not null,
  created_at timestamptz not null default now()
);
create index if not exists events_wedding on events (wedding_id, created_at desc);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references weddings(id) on delete cascade,
  file_id uuid not null references files(id) on delete cascade,
  kind text not null default 'post' check (kind in ('post', 'remove')),
  who text,
  link text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- Failed PIN and password tries, so nobody can guess them.
create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists attempts_key on attempts (key, created_at desc);

-- Lock every table. Only the app's server, with the secret key, can use them.
alter table weddings enable row level security;
alter table guests enable row level security;
alter table files enable row level security;
alter table events enable row level security;
alter table reports enable row level security;
alter table attempts enable row level security;
