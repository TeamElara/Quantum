insert into storage.buckets (id, name, public, allowed_mime_types)
values ('course-media', 'course-media', false, array['video/mp4', 'image/jpeg']);

-- Only the server may create links for these objects, even if a broader policy is added for another bucket.
create policy course_media_server_only on storage.objects
as restrictive for all to anon, authenticated
using (bucket_id <> 'course-media')
with check (bucket_id <> 'course-media');
