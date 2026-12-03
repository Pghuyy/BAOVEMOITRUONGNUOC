-- ============================================================================
-- BLUE TRACE – SUPABASE DATABASE, STORAGE & ROW LEVEL SECURITY (RLS) SCHEMA
-- Chạy toàn bộ tập lệnh này trong Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 0. Extension cần thiết cho UUID
create extension if not exists pgcrypto;

-- 1. Bảng quản trị viên (chỉ những tài khoản được thêm vào bảng này mới có quyền sửa/xóa/upload)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Admins can read own admin_users record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Hàm tiện ích kiểm tra quyền quản trị
create or replace function public.is_blue_trace_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- 2. Bảng media_items (lưu metadata ảnh & video thực tế)
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  media_type text not null check (media_type in ('image', 'video')),
  storage_path text not null,
  category text not null default 'hanh-dong',
  captured_at text,
  location text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.media_items enable row level security;

-- Người xem công khai chỉ được đọc media đã xuất bản
create policy "Public read published media_items"
  on public.media_items
  for select
  to anon, authenticated
  using (is_published = true or public.is_blue_trace_admin());

-- Chỉ quản trị viên được phép thêm, sửa, xóa media_items
create policy "Admin insert media_items"
  on public.media_items
  for insert
  to authenticated
  with check (public.is_blue_trace_admin());

create policy "Admin update media_items"
  on public.media_items
  for update
  to authenticated
  using (public.is_blue_trace_admin())
  with check (public.is_blue_trace_admin());

create policy "Admin delete media_items"
  on public.media_items
  for delete
  to authenticated
  using (public.is_blue_trace_admin());

-- 3. Bảng articles (lưu kho bài luận)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null,
  excerpt text not null,
  content jsonb not null default '[]'::jsonb,
  cover_image text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.articles enable row level security;

create policy "Public read published articles"
  on public.articles
  for select
  to anon, authenticated
  using (is_published = true or public.is_blue_trace_admin());

create policy "Admin manage articles"
  on public.articles
  for all
  to authenticated
  using (public.is_blue_trace_admin())
  with check (public.is_blue_trace_admin());

-- 4. Bảng quiz_questions (quản lý câu hỏi trắc nghiệm)
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  topic_number integer not null,
  topic_label text not null,
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.quiz_questions enable row level security;

create policy "Public read published quiz_questions"
  on public.quiz_questions
  for select
  to anon, authenticated
  using (is_published = true or public.is_blue_trace_admin());

create policy "Admin manage quiz_questions"
  on public.quiz_questions
  for all
  to authenticated
  using (public.is_blue_trace_admin())
  with check (public.is_blue_trace_admin());

-- 5. Storage Buckets (blue-trace-images & blue-trace-videos)
insert into storage.buckets (id, name, public)
values
  ('blue-trace-images', 'blue-trace-images', true),
  ('blue-trace-videos', 'blue-trace-videos', true)
on conflict (id) do update set public = true;

-- Chính sách Storage:
-- Ai cũng có thể xem tệp công khai trong 2 bucket
create policy "Public read blue-trace media objects"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id in ('blue-trace-images', 'blue-trace-videos'));

-- Chỉ Admin mới được upload, sửa hoặc xóa file trong Storage
create policy "Admin upload blue-trace media objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('blue-trace-images', 'blue-trace-videos')
    and public.is_blue_trace_admin()
  );

create policy "Admin update blue-trace media objects"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('blue-trace-images', 'blue-trace-videos')
    and public.is_blue_trace_admin()
  )
  with check (
    bucket_id in ('blue-trace-images', 'blue-trace-videos')
    and public.is_blue_trace_admin()
  );

create policy "Admin delete blue-trace media objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('blue-trace-images', 'blue-trace-videos')
    and public.is_blue_trace_admin()
  );

-- ============================================================================
-- 6. PRESENTATION FOCUS MODE (Phiên tập trung khi thuyết trình & Control Center)
-- ============================================================================

create table if not exists public.presentation_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Thuyết trình BLUE TRACE – TP. Quảng Ninh',
  status text not null check (status in ('idle', 'active', 'ended')) default 'idle',
  duration_ms integer not null default 600000 check (duration_ms > 0 and duration_ms <= 3600000),
  started_at timestamptz,
  expires_at timestamptz,
  ended_at timestamptz,
  ended_by uuid references auth.users(id) on delete set null,
  participant_count integer not null default 0,
  interruption_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.presentation_sessions enable row level security;

-- Người tham gia chỉ đọc được trạng thái phiên cần thiết; không được tạo/sửa/kết thúc phiên
drop policy if exists "Public read presentation_sessions" on public.presentation_sessions;
create policy "Public read presentation_sessions"
  on public.presentation_sessions
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin insert presentation_sessions" on public.presentation_sessions;
create policy "Admin insert presentation_sessions"
  on public.presentation_sessions
  for insert
  to authenticated
  with check (public.is_blue_trace_admin());

drop policy if exists "Admin update presentation_sessions" on public.presentation_sessions;
create policy "Admin update presentation_sessions"
  on public.presentation_sessions
  for update
  to authenticated
  using (public.is_blue_trace_admin())
  with check (public.is_blue_trace_admin());

drop policy if exists "Admin delete presentation_sessions" on public.presentation_sessions;
create policy "Admin delete presentation_sessions"
  on public.presentation_sessions
  for delete
  to authenticated
  using (public.is_blue_trace_admin());

-- Bảng ghi nhận thiết bị tham gia & số lần chuyển tab ẩn danh theo phiên
create table if not exists public.presentation_participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.presentation_sessions(id) on delete cascade,
  device_token text not null check (char_length(device_token) between 8 and 80),
  platform text not null check (platform in ('ios', 'android', 'mobile')) default 'mobile',
  dismissed_attempts integer not null default 0 check (dismissed_attempts >= 0 and dismissed_attempts <= 500),
  is_released boolean not null default false,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (session_id, device_token)
);

alter table public.presentation_participants enable row level security;

-- Chỉ quản trị viên mới được xem danh sách thiết bị tham gia chi tiết
drop policy if exists "Admin read presentation_participants" on public.presentation_participants;
create policy "Admin read presentation_participants"
  on public.presentation_participants
  for select
  to authenticated
  using (public.is_blue_trace_admin());

drop policy if exists "Admin manage presentation_participants" on public.presentation_participants;
create policy "Admin manage presentation_participants"
  on public.presentation_participants
  for all
  to authenticated
  using (public.is_blue_trace_admin())
  with check (public.is_blue_trace_admin());

-- Hàm RPC an toàn để thiết bị di động báo danh & đồng bộ số lần gián đoạn lên máy chủ
-- mà không cấp quyền sửa bảng presentation_sessions trực tiếp cho anon
create or replace function public.sync_focus_participant(
  p_session_id uuid,
  p_device_token text,
  p_platform text default 'mobile',
  p_dismissed_attempts integer default 0,
  p_is_released boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_expires timestamptz;
  v_safe_platform text;
  v_safe_attempts integer;
begin
  if p_session_id is null or p_device_token is null or char_length(trim(p_device_token)) < 8 then
    return;
  end if;

  select status, expires_at
  into v_status, v_expires
  from public.presentation_sessions
  where id = p_session_id;

  if v_status is null or v_status <> 'active' or (v_expires is not null and v_expires <= now()) then
    return;
  end if;

  v_safe_platform := case
    when p_platform in ('ios', 'android', 'mobile') then p_platform
    else 'mobile'
  end;
  v_safe_attempts := greatest(0, least(coalesce(p_dismissed_attempts, 0), 500));

  insert into public.presentation_participants (
    session_id,
    device_token,
    platform,
    dismissed_attempts,
    is_released,
    last_seen_at
  )
  values (
    p_session_id,
    left(trim(p_device_token), 80),
    v_safe_platform,
    v_safe_attempts,
    coalesce(p_is_released, false),
    now()
  )
  on conflict (session_id, device_token)
  do update set
    platform = excluded.platform,
    dismissed_attempts = greatest(public.presentation_participants.dismissed_attempts, excluded.dismissed_attempts),
    is_released = excluded.is_released,
    last_seen_at = now();

  update public.presentation_sessions s
  set
    participant_count = (
      select count(*)::integer
      from public.presentation_participants p
      where p.session_id = p_session_id
    ),
    interruption_count = (
      select coalesce(sum(p.dismissed_attempts), 0)::integer
      from public.presentation_participants p
      where p.session_id = p_session_id
    ),
    updated_at = now()
  where s.id = p_session_id;
end;
$$;

grant execute on function public.sync_focus_participant(uuid, text, text, integer, boolean) to anon, authenticated;

-- Bật Supabase Realtime cho bảng presentation_sessions để đẩy lệnh kết thúc tới điện thoại
do $$
begin
  alter publication supabase_realtime add table public.presentation_sessions;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

-- ============================================================================
-- BƯỚC CUỐI QUAN TRỌNG SAU KHI TẠO USER ADMIN TRONG AUTHENTICATION -> USERS:
-- Thay YOUR_ADMIN_USER_UUID và email của bạn rồi chạy dòng sau:
--
-- insert into public.admin_users (user_id, email)
-- values ('YOUR_ADMIN_USER_UUID', 'your-email@example.com');
-- ============================================================================

