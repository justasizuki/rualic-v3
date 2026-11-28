# Rualic Song Total v3

## 1. Supabase SQL (safe to re-run)
create table if not exists videos(id text primary key,name text,author text,description text,release_date date,cover_url text,video_url text,created_at timestamptz default now());
alter table videos enable row level security;
drop policy if exists "read" on videos;
drop policy if exists "add" on videos;
create policy "read" on videos for select using(true);
create policy "add" on videos for insert with check(true);
grant usage on schema public to anon;
grant select, insert on public.videos to anon;
insert into storage.buckets(id,name,public) values('media','media',true) on conflict (id) do update set public=true;
drop policy if exists "up" on storage.objects;
create policy "up" on storage.objects for insert with check(bucket_id='media');

## 2. Push to a NEW GitHub repo (Termux)
cd ~ && rm -rf rualic-v3 && unzip -o ~/storage/downloads/rualic-v3.zip && cd rualic-v3
git init -b main && git add -A && git commit -m "Rualic v3"
gh repo create rualic-v3 --public --source=. --push

## 3. Netlify (new site from GitHub)
Add new site -> Import an existing project -> GitHub -> rualic-v3
Build command: empty. Publish directory: .
Then Domains -> add rualic.xyz.

## 4. Check
curl -s https://rualic.xyz/v/VIDEOID | grep -o 'og-ok\|og:title\|og:image'

## 5. Google
Search Console -> add rualic.xyz -> submit https://rualic.xyz/sitemap.xml
