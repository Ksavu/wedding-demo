-- Adds the "Only us" choice. Paste into Supabase > SQL Editor and press Run.
-- Safe to run more than once. Nothing is deleted.
alter table weddings drop constraint if exists weddings_photos_privacy_check;
alter table weddings add constraint weddings_photos_privacy_check check (photos_privacy in ('us', 'private', 'open'));
alter table weddings drop constraint if exists weddings_videos_privacy_check;
alter table weddings add constraint weddings_videos_privacy_check check (videos_privacy in ('us', 'private', 'open'));
alter table files drop constraint if exists files_privacy_check;
alter table files add constraint files_privacy_check check (privacy in ('us', 'private', 'open'));
