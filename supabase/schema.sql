-- 수행평가 과정물 & 결과물 데이터베이스
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 하면 됩니다. (여러 번 실행해도 안전)

-- 1) 수행평가 게시물 ------------------------------------------------------
create table if not exists public.assessments (
  id          uuid primary key default gen_random_uuid(),
  grade       smallint not null check (grade between 1 and 3),
  semester    smallint not null check (semester in (1, 2)),
  unit        text     not null,                                   -- 예: '4. 성장의 시간'
  kind        text     not null check (kind in ('process', 'result')), -- 과정물 / 결과물
  title       text     not null,
  description text     not null default '',
  author      text     not null default '',                        -- 예: '1학년 3반 모둠 4'
  emoji       text     not null default '📄',
  color       text     not null default 'sky',
  likes       integer  not null default 0,
  published   boolean  not null default true,                      -- false 로 두면 화면에서 숨김
  created_at  timestamptz not null default now()
);

-- 2) 게시물에 붙는 자료들 (PDF, 구글 시트 링크, 이미지, 기타 파일) ---------
create table if not exists public.assessment_files (
  id            uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  type          text not null check (type in ('pdf', 'sheet', 'doc', 'slide', 'image', 'link', 'file')),
  label         text not null default '',        -- 버튼에 보일 이름
  url           text not null,                    -- 링크 주소 또는 저장소 공개 주소
  storage_path  text,                             -- 직접 올린 파일이면 저장소 안의 경로
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists assessments_filter_idx on public.assessments (grade, kind, created_at desc);
create index if not exists assessment_files_parent_idx on public.assessment_files (assessment_id, sort_order);

-- 3) 보안(RLS): 누구나 읽기, 쓰기는 로그인한 선생님만 ----------------------
alter table public.assessments      enable row level security;
alter table public.assessment_files enable row level security;

drop policy if exists "public read assessments" on public.assessments;
create policy "public read assessments" on public.assessments
  for select using (published = true or auth.role() = 'authenticated');

drop policy if exists "teacher write assessments" on public.assessments;
create policy "teacher write assessments" on public.assessments
  for all to authenticated using (true) with check (true);

drop policy if exists "public read files" on public.assessment_files;
create policy "public read files" on public.assessment_files
  for select using (
    exists (select 1 from public.assessments a
            where a.id = assessment_id and (a.published = true or auth.role() = 'authenticated'))
  );

drop policy if exists "teacher write files" on public.assessment_files;
create policy "teacher write files" on public.assessment_files
  for all to authenticated using (true) with check (true);

-- 4) 좋아요: 방문자가 likes 를 직접 고치지 못하게 함수로만 +1 ---------------
create or replace function public.like_assessment(p_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.assessments set likes = likes + 1
  where id = p_id and published = true
  returning likes;
$$;
revoke all on function public.like_assessment(uuid) from public;
grant execute on function public.like_assessment(uuid) to anon, authenticated;

-- 5) 파일 저장소: 공개 읽기, 업로드/삭제는 선생님만 (PDF 등 20MB 까지) -------
insert into storage.buckets (id, name, public, file_size_limit)
values ('assessment-files', 'assessment-files', true, 20971520)
on conflict (id) do update set public = true, file_size_limit = 20971520;

drop policy if exists "storage public read" on storage.objects;
create policy "storage public read" on storage.objects
  for select using (bucket_id = 'assessment-files');

drop policy if exists "storage teacher insert" on storage.objects;
create policy "storage teacher insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'assessment-files');

drop policy if exists "storage teacher update" on storage.objects;
create policy "storage teacher update" on storage.objects
  for update to authenticated using (bucket_id = 'assessment-files');

drop policy if exists "storage teacher delete" on storage.objects;
create policy "storage teacher delete" on storage.objects
  for delete to authenticated using (bucket_id = 'assessment-files');

-- 6) 오늘의 질문 "생각 나무" 열매(학생 답) ---------------------------------
-- 누구나 답을 달고 읽을 수 있어요. 고치기·지우기는 로그인한 선생님만 (#admin).
create table if not exists public.question_answers (
  id           uuid primary key default gen_random_uuid(),
  question_key text not null check (question_key ~ '^\d{4}-\d{2}-\d{2}$'),  -- 날짜, 예: '2026-11-04'
  question     text not null default '' check (char_length(question) <= 300),
  nickname     text not null check (char_length(btrim(nickname)) between 1 and 12),
  body         text not null check (char_length(btrim(body)) between 1 and 200),
  created_at   timestamptz not null default now(),
  check (nickname !~ '[<>]' and body !~ '[<>]')
);
create index if not exists question_answers_day_idx on public.question_answers (question_key, created_at);

alter table public.question_answers enable row level security;

drop policy if exists "public read answers" on public.question_answers;
create policy "public read answers" on public.question_answers
  for select using (true);

drop policy if exists "public add answers" on public.question_answers;
create policy "public add answers" on public.question_answers
  for insert to anon, authenticated with check (true);

drop policy if exists "teacher manage answers" on public.question_answers;
create policy "teacher manage answers" on public.question_answers
  for delete to authenticated using (true);

grant select, insert on public.question_answers to anon, authenticated;
grant delete on public.question_answers to authenticated;

-- 7) 게임 기록 (예: 1학년 2학기 문법 게임 "사라진 문법 열쇠") ---------------
-- 학생은 로그인 없이 학번 + 이름 + 비밀번호 4자리로 들어와요. 다른 기기에서도 이어서 할 수 있어요.
-- 학생(anon)은 표를 직접 읽거나 쓸 수 없고, 아래 두 함수로만 자기 기록을 불러오고 저장해요.
-- 선생님(#admin 로그인)은 모든 기록을 보고, 비밀번호 초기화·삭제를 할 수 있어요.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.game_progress (
  game         text not null check (game ~ '^[a-z0-9-]{1,40}$'),
  student_no   text not null check (student_no ~ '^[1-3][0-9]{4}$'),         -- 학번 5자리, 예: 10305
  student_name text not null check (char_length(btrim(student_name)) between 1 and 10 and student_name !~ '[<>]'),
  pin_hash     text,                                                           -- 비어 있으면 다음 접속 때 새 비밀번호를 정해요
  fail_count   integer not null default 0,
  state        jsonb not null default '{}'::jsonb check (pg_column_size(state) < 100000),
  done_count   integer not null default 0,
  total_count  integer not null default 0,
  escaped      boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  primary key (game, student_no)
);

alter table public.game_progress enable row level security;

drop policy if exists "teacher read games" on public.game_progress;
create policy "teacher read games" on public.game_progress
  for select to authenticated using (true);
drop policy if exists "teacher update games" on public.game_progress;
create policy "teacher update games" on public.game_progress
  for update to authenticated using (true) with check (true);
drop policy if exists "teacher delete games" on public.game_progress;
create policy "teacher delete games" on public.game_progress
  for delete to authenticated using (true);

revoke all on public.game_progress from anon;
grant select, update, delete on public.game_progress to authenticated;

-- 불러오기: 처음이면 새로 만들고, 비밀번호가 맞으면 저장된 기록을 돌려줘요.
-- 비밀번호를 10번 틀리면 잠겨요. 선생님이 #admin 에서 비밀번호를 초기화하면 풀려요.
create or replace function public.game_load(p_game text, p_no text, p_name text, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare r public.game_progress;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    return jsonb_build_object('status', 'bad_pin');
  end if;
  select * into r from public.game_progress where game = p_game and student_no = p_no for update;
  if not found then
    insert into public.game_progress (game, student_no, student_name, pin_hash)
    values (p_game, p_no, btrim(p_name), crypt(p_pin, gen_salt('bf')));
    return jsonb_build_object('status', 'new');
  end if;
  if r.pin_hash is null then
    update public.game_progress
       set pin_hash = crypt(p_pin, gen_salt('bf')), fail_count = 0, student_name = btrim(p_name)
     where game = p_game and student_no = p_no;
    return jsonb_build_object('status', 'ok', 'state', r.state, 'pin_reset', true);
  end if;
  if r.fail_count >= 10 then
    return jsonb_build_object('status', 'locked');
  end if;
  if r.pin_hash <> crypt(p_pin, r.pin_hash) then
    update public.game_progress set fail_count = fail_count + 1 where game = p_game and student_no = p_no;
    return jsonb_build_object('status', 'wrong_pin');
  end if;
  update public.game_progress set fail_count = 0, student_name = btrim(p_name)
   where game = p_game and student_no = p_no;
  return jsonb_build_object('status', 'ok', 'state', r.state);
end;
$$;

-- 저장하기: 비밀번호가 맞을 때만 자기 기록을 덮어써요.
create or replace function public.game_save(p_game text, p_no text, p_pin text, p_state jsonb,
                                            p_done integer, p_total integer, p_escaped boolean)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare r public.game_progress;
begin
  select * into r from public.game_progress where game = p_game and student_no = p_no;
  if not found then return 'missing'; end if;
  if r.pin_hash is null or r.fail_count >= 10 or r.pin_hash <> crypt(coalesce(p_pin, ''), r.pin_hash) then
    return 'wrong_pin';
  end if;
  update public.game_progress
     set state = coalesce(p_state, '{}'::jsonb),
         done_count = greatest(coalesce(p_done, 0), 0),
         total_count = greatest(coalesce(p_total, 0), 0),
         escaped = coalesce(p_escaped, false),
         updated_at = now()
   where game = p_game and student_no = p_no;
  return 'ok';
end;
$$;

revoke all on function public.game_load(text, text, text, text) from public;
revoke all on function public.game_save(text, text, text, jsonb, integer, integer, boolean) from public;
grant execute on function public.game_load(text, text, text, text) to anon, authenticated;
grant execute on function public.game_save(text, text, text, jsonb, integer, integer, boolean) to anon, authenticated;

notify pgrst, 'reload schema';
