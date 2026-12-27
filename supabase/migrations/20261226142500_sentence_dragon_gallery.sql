-- Teacher-approved, opt-in snapshots. No student number, real name or learning data in class responses.
create schema dragon_room;
revoke all on schema dragon_room from public, anon, authenticated;
create table dragon_room.staff (teacher uuid primary key references auth.users(id) on delete cascade);
-- Bootstrap only for this single-teacher archive. New logins never become teachers automatically.
insert into dragon_room.staff
select id from auth.users where not is_anonymous and email_confirmed_at is not null
and (select count(*) from auth.users where not is_anonymous and email_confirmed_at is not null)=1;

create table dragon_room.members (
 game text not null default 'sentence-dragon' check (game='sentence-dragon'),
 student_no text primary key,
 id uuid unique not null default gen_random_uuid(),
 approved boolean not null default false,
 look text check(look ~ '^[1-5][0-8][0-4][0-3][0-2]{6}[0-4][0-3]$'),
 alias text not null default '새싹이' check (alias ~ '^[가-힣]{1,8}$'),
 visible boolean not null default false,
 check(not visible or (approved and look is not null)),
 foreign key(game,student_no) references public.game_progress(game,student_no) on delete cascade
);
create table dragon_room.hearts(
 sender uuid references dragon_room.members(id) on delete cascade,
 recipient uuid references dragon_room.members(id) on delete cascade,
 primary key(sender,recipient),check(sender<>recipient)
);
create table dragon_room.gifts(
 sender uuid references dragon_room.members(id) on delete cascade,
 recipient uuid not null references dragon_room.members(id) on delete cascade,
 sent date not null,
 primary key(sender,sent),check(sender<>recipient)
);
create index dragon_hearts_to on dragon_room.hearts(recipient);
create index dragon_gifts_to on dragon_room.gifts(recipient);
revoke all on all tables in schema dragon_room from public, anon, authenticated;
alter table dragon_room.staff enable row level security;
alter table dragon_room.members enable row level security;
alter table dragon_room.hearts enable row level security;
alter table dragon_room.gifts enable row level security;

create function dragon_room.reset_access() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update dragon_room.members set approved=false, visible=false where student_no=new.student_no;
 return new;
end $$;
revoke all on function dragon_room.reset_access() from public,anon,authenticated;
create trigger dragon_pin_reset after update of pin_hash on public.game_progress
 for each row when (new.game='sentence-dragon' and old.pin_hash is distinct from new.pin_hash)
 execute function dragon_room.reset_access();

create function public.dragon_teacher(p_action text default 'list',p_no text default null,p_alias text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from dragon_room.staff where teacher=auth.uid()) then
   raise insufficient_privilege;
 end if;
 if p_action='approve' then
   insert into dragon_room.members(student_no,approved)
   select student_no,true from public.game_progress where game='sentence-dragon' and student_no=p_no and pin_hash is not null
   on conflict(student_no) do update set approved=true;
   if not found then raise exception 'missing login'; end if;
 elsif p_action='revoke' then
   update dragon_room.members set approved=false,visible=false where student_no=p_no;
 elsif p_action='hide' then
   update dragon_room.members set visible=false where student_no=p_no;
 elsif p_action='rename' then
   update dragon_room.members set alias=btrim(p_alias) where student_no=p_no;
 elsif p_action is distinct from 'list' then raise exception 'unknown action';
 end if;
 return coalesce((select jsonb_object_agg(student_no,jsonb_build_object('approved',approved,'visible',visible,'alias',alias))
                 from dragon_room.members),'{}'::jsonb);
end $$;
revoke all on function public.dragon_teacher(text,text,text) from public,anon,authenticated;
grant execute on function public.dragon_teacher(text,text,text) to authenticated;

create function public.game_gallery(p_game text,p_no text,p_pin text,p_action text default 'list',
 p_target uuid default null,p_look text default null,p_alias text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 login public.game_progress%rowtype;
 me dragon_room.members%rowtype;
 kst date := (now() at time zone 'Asia/Seoul')::date;
 cards jsonb;
begin
 if p_game is distinct from 'sentence-dragon' or p_no is null or p_pin is null or p_pin !~ '^[0-9]{4}$' then
  return '{"status":"login"}';
 end if;
 select * into login from public.game_progress where game='sentence-dragon' and student_no=p_no for update;
 if not found or login.pin_hash is null or login.fail_count>=10 then return '{"status":"login"}'; end if;
 if extensions.crypt(p_pin,login.pin_hash) is distinct from login.pin_hash then
   update public.game_progress set fail_count=fail_count+1 where game='sentence-dragon' and student_no=p_no;
   return '{"status":"login"}';
 end if;
 select * into me from dragon_room.members where student_no=p_no and approved for update;
 if not found then return '{"status":"pending"}'; end if;
 if p_action='publish' then
   if p_look is null or p_look !~ '^[1-5][0-8][0-4][0-3][0-2]{6}[0-4][0-3]$' then return '{"status":"invalid"}';end if;
   if me.look is null and (p_alias is null or p_alias !~ '^(봄빛|여름|가을|겨울|달빛|별빛|구름|노을|새벽|바다)(콩|별|송이|날개|용|푸딩|구슬|단추|토리|밤비)$') then return '{"status":"invalid"}';end if;
   update dragon_room.members set visible=true,look=p_look,alias=case when look is null then p_alias else alias end where id=me.id;
 elsif p_action='withdraw' then
   update dragon_room.members set visible=false where id=me.id;
 elsif p_action in ('heart','unheart','gift') then
   if not exists(select from dragon_room.members m where m.id=p_target and m.id<>me.id and m.approved and m.visible
        and left(m.student_no,3)=left(p_no,3)) then return '{"status":"gone"}';end if;
   if p_action='gift' then
     insert into dragon_room.gifts values (me.id,p_target,kst) on conflict do nothing;
   elsif p_action='heart' then
     insert into dragon_room.hearts values(me.id,p_target) on conflict do nothing;
   else delete from dragon_room.hearts where sender=me.id and recipient=p_target;
   end if;
 elsif p_action is distinct from 'list' then return '{"status":"invalid"}';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'alias',m.alias,'look',m.look,'mine',m.id=me.id,
   'likes',(select count(*) from dragon_room.hearts h where h.recipient=m.id),
   'liked',exists(select from dragon_room.hearts h where h.sender=me.id and h.recipient=m.id)) order by m.id),'[]'::jsonb)
 into cards from dragon_room.members m where m.visible and m.approved and left(m.student_no,3)=left(p_no,3);
 return jsonb_build_object('status','ok','cards',cards,'alias',(select alias from dragon_room.members where id=me.id and look is not null),
  'gifts',(select count(*) from dragon_room.gifts where recipient=me.id),
  'sent',exists(select from dragon_room.gifts where sender=me.id and sent=kst));
end $$;
revoke all on function public.game_gallery(text,text,text,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.game_gallery(text,text,text,text,uuid,text,text) to anon,authenticated;
notify pgrst,'reload schema';
