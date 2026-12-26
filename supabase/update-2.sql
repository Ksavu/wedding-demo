-- Guest photos get their own privacy choice, and guests can ask to be removed from a photo.
-- Paste into Supabase > SQL Editor and press Run. Safe to run more than once. Nothing is deleted.
alter table weddings add column if not exists guests_privacy text check (guests_privacy in ('us', 'private', 'open'));
alter table reports add column if not exists kind text not null default 'post' check (kind in ('post', 'remove'));
alter table reports add column if not exists who text;
