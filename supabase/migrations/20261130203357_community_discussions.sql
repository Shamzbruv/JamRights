create schema jr_discussion;
revoke all on schema jr_discussion from public, anon, authenticated;

create table jr_discussion.posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  alias text not null check (char_length(alias) between 2 and 32),
  topic text not null check (topic in ('housing','work','consumer','traffic','family','other')),
  title text not null check (char_length(btrim(title)) between 8 and 110),
  body text not null check (char_length(btrim(body)) between 20 and 3000),
  open_to_lawyer boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index discussion_posts_feed on jr_discussion.posts (created_at desc, id desc) where not hidden;
create index discussion_posts_author on jr_discussion.posts (owner_id, created_at);

create table jr_discussion.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references jr_discussion.posts(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  alias text not null check (char_length(alias) between 2 and 32),
  body text not null check (char_length(btrim(body)) between 2 and 1500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index discussion_comments_thread on jr_discussion.comments (post_id, created_at, id);
create index discussion_comments_author on jr_discussion.comments (owner_id, created_at);

create table jr_discussion.likes (
  post_id uuid not null references jr_discussion.posts(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, owner_id)
);

create table jr_discussion.lawyers (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 3 and 100),
  registration text not null check (registration ~ '^[0-9]{1,12}$'),
  status text not null default 'pending' check (status in ('pending','approved','declined','revoked')),
  verified_until timestamptz,
  created_at timestamptz not null default now()
);
create unique index discussion_lawyer_registration on jr_discussion.lawyers (registration) where status = 'approved';

create table jr_discussion.staff (
  owner_id uuid primary key references auth.users(id) on delete cascade
);

create table jr_discussion.requests (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references jr_discussion.posts(id) on delete cascade,
  lawyer_id uuid not null references jr_discussion.lawyers(owner_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined','closed')),
  created_at timestamptz not null default now(),
  unique (post_id, lawyer_id)
);
create index discussion_requests_lawyer on jr_discussion.requests (lawyer_id, created_at);

create table jr_discussion.messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references jr_discussion.requests(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 2 and 2500),
  created_at timestamptz not null default now()
);
create index discussion_messages_request on jr_discussion.messages (request_id, created_at, id);

create table jr_discussion.reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references jr_discussion.posts(id) on delete cascade,
  comment_id uuid references jr_discussion.comments(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('privacy','harassment','spam','other')),
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  unique nulls not distinct (post_id, comment_id, reporter_id)
);

alter table jr_discussion.posts enable row level security;
alter table jr_discussion.comments enable row level security;
alter table jr_discussion.likes enable row level security;
alter table jr_discussion.lawyers enable row level security;
alter table jr_discussion.staff enable row level security;
alter table jr_discussion.requests enable row level security;
alter table jr_discussion.messages enable row level security;
alter table jr_discussion.reports enable row level security;

create function jr_discussion.actor() returns uuid language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'is_anonymous', 'false') = 'true' then
    raise exception 'Sign in to continue.' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

create function jr_discussion.is_lawyer(account uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select from jr_discussion.lawyers l where l.owner_id = account and l.status = 'approved' and l.verified_until > now());
$$;

create function jr_discussion.check_public_text(p_alias text, p_content text) returns void language plpgsql immutable set search_path = '' as $$
begin
  if p_alias is null or p_alias !~ '^[[:alnum:] ._''-]{2,32}$' or p_alias ~* '(attorney|lawyer|moderator|admin|jamrights)' then
    raise exception 'Choose a nickname without contact details or professional titles.' using errcode = '22023';
  end if;
  if (p_alias || ' ' || p_content) ~* '(@|https?://|www[.]|[0-9]([ .()+-]*[0-9]){6,})' then
    raise exception 'Remove links, contact details and identifying numbers before posting.' using errcode = '22023';
  end if;
end;
$$;

create function public.community_feed(p_post uuid default null, p_topic text default null, p_queue boolean default false, p_offset integer default 0, p_mine boolean default false)
returns table(id uuid, alias text, topic text, title text, body text, created_at timestamptz, open_to_lawyer boolean, mine boolean, liked boolean, likes bigint, comments bigint, hidden boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.alias, p.topic, p.title,
    case when p_post is null then left(p.body, 500) else p.body end, p.created_at,
    p.open_to_lawyer, coalesce(p.owner_id = auth.uid(), false),
    exists (select from jr_discussion.likes l where l.post_id = p.id and l.owner_id = auth.uid()),
    (select count(*) from jr_discussion.likes l where l.post_id = p.id),
    (select count(*) from jr_discussion.comments c where c.post_id = p.id and not c.hidden), p.hidden
  from jr_discussion.posts p
  where (not p.hidden or ((p_mine or p_post is not null) and p.owner_id = auth.uid()))
    and (not p_mine or p.owner_id = auth.uid())
    and (p_post is null or p.id = p_post)
    and (p_topic is null or p.topic = p_topic)
    and (not p_queue or (p.open_to_lawyer and p.owner_id <> auth.uid() and jr_discussion.is_lawyer(auth.uid())))
  order by p.created_at desc, p.id desc
  limit 20 offset greatest(p_offset, 0);
$$;

create function public.community_comments(p_post uuid, p_offset integer default 0)
returns table(id uuid, alias text, body text, created_at timestamptz, mine boolean)
language sql stable security definer set search_path = '' as $$
  select c.id, c.alias, c.body, c.created_at, coalesce(c.owner_id = auth.uid(), false)
  from jr_discussion.comments c join jr_discussion.posts p on p.id = c.post_id
  where c.post_id = p_post and not c.hidden and not p.hidden
  order by c.created_at, c.id limit 30 offset greatest(p_offset, 0);
$$;

create function public.community_publish(p_id uuid, p_topic text, p_alias text, p_title text, p_body text, p_open boolean, p_confirm boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := jr_discussion.actor();
begin
  if p_confirm is distinct from true then raise exception 'Confirm that this post can be read publicly.'; end if;
  perform jr_discussion.check_public_text(btrim(p_alias), p_title || ' ' || p_body);
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 19));
  if exists (select from jr_discussion.posts where id = p_id and owner_id = actor) then return p_id; end if;
  if (select count(*) from jr_discussion.posts where owner_id = actor and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Please wait before publishing another post.';
  end if;
  insert into jr_discussion.posts (id, owner_id, topic, alias, title, body, open_to_lawyer)
  values (p_id, actor, p_topic, btrim(p_alias), btrim(p_title), btrim(p_body), p_open);
  return p_id;
end;
$$;

create function public.community_interact(p_action text, p_post uuid, p_comment uuid default null,
  p_alias text default null, p_body text default null, p_flag boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := jr_discussion.actor();
  thread jr_discussion.posts;
begin
  select * into thread from jr_discussion.posts where id = p_post for update;
  if not found or (thread.hidden and thread.owner_id <> actor and p_action <> 'delete_comment') then
    raise exception 'This discussion is unavailable.';
  end if;
  case p_action
    when 'like' then
      if thread.hidden then raise exception 'This discussion is unavailable.'; end if;
      if p_flag then
        insert into jr_discussion.likes (post_id, owner_id) values (p_post, actor) on conflict do nothing;
      else
        delete from jr_discussion.likes where post_id = p_post and owner_id = actor;
      end if;
    when 'comment' then
      if thread.hidden then raise exception 'This discussion is unavailable.'; end if;
      perform jr_discussion.check_public_text(btrim(p_alias), p_body);
      perform pg_advisory_xact_lock(hashtextextended(actor::text, 19));
      if exists (select from jr_discussion.comments where id = p_comment and owner_id = actor and post_id = p_post) then return; end if;
      if (select count(*) from jr_discussion.comments where owner_id = actor and created_at > now() - interval '1 hour') >= 30 then
        raise exception 'Please wait before posting another comment.';
      end if;
      insert into jr_discussion.comments (id, post_id, owner_id, alias, body)
      values (p_comment, p_post, actor, btrim(p_alias), btrim(p_body));
    when 'delete_post' then
      if thread.owner_id <> actor then raise exception 'Only the author can remove this post.' using errcode = '42501'; end if;
      delete from jr_discussion.posts where id = p_post;
    when 'delete_comment' then
      delete from jr_discussion.comments where id = p_comment and post_id = p_post and owner_id = actor;
      if not found then raise exception 'Only the author can remove this comment.' using errcode = '42501'; end if;
    when 'contact' then
      if thread.owner_id <> actor or thread.hidden then raise exception 'Only the author can change this setting.' using errcode = '42501'; end if;
      update jr_discussion.posts set open_to_lawyer = p_flag where id = p_post;
      if not p_flag then
        update jr_discussion.requests set status = 'closed' where post_id = p_post and status = 'pending';
      end if;
    when 'report' then
      if thread.hidden or (p_comment is not null and not exists (
        select from jr_discussion.comments where id = p_comment and post_id = p_post and not hidden
      )) then raise exception 'This content is unavailable.'; end if;
      insert into jr_discussion.reports (post_id, comment_id, reporter_id, reason)
      values (p_post, p_comment, actor, p_body) on conflict do nothing;
    else
      raise exception 'Unknown discussion action.';
  end case;
end;
$$;

create function public.community_account() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'lawyer', jr_discussion.is_lawyer(jr_discussion.actor()),
    'staff', exists (select from jr_discussion.staff where owner_id = auth.uid()),
    'application', (select jsonb_build_object('name', l.name, 'registration', l.registration, 'status', l.status, 'verified_until', l.verified_until)
      from jr_discussion.lawyers l where l.owner_id = auth.uid())
  );
$$;

create function public.community_apply(p_name text, p_registration text) returns void
language plpgsql security definer set search_path = '' as $$
declare actor uuid := jr_discussion.actor();
begin
  insert into jr_discussion.lawyers (owner_id, name, registration)
  values (actor, btrim(p_name), regexp_replace(btrim(p_registration), '^0+([0-9])', '\1'))
  on conflict (owner_id) do update
    set name = excluded.name, registration = excluded.registration, status = 'pending', verified_until = null, created_at = now()
    where jr_discussion.lawyers.status = 'declined' or
      (jr_discussion.lawyers.status = 'approved' and jr_discussion.lawyers.verified_until <= now());
  if not found then raise exception 'A current application or lawyer account already exists.'; end if;
end;
$$;

create function public.community_inbox(p_offset integer default 0)
returns table(id uuid, post_id uuid, title text, lawyer text, registration text, status text, incoming boolean, active_lawyer boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, p.id, p.title, l.name, l.registration, r.status, p.owner_id = auth.uid(),
    jr_discussion.is_lawyer(r.lawyer_id), r.created_at
  from jr_discussion.requests r join jr_discussion.posts p on p.id = r.post_id
    join jr_discussion.lawyers l on l.owner_id = r.lawyer_id
  where jr_discussion.actor() in (p.owner_id, r.lawyer_id)
  order by r.created_at desc, r.id desc limit 20 offset greatest(p_offset, 0);
$$;

create function public.community_connect(p_action text, p_post uuid default null, p_request uuid default null,
  p_body text default null, p_message uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := jr_discussion.actor();
  thread jr_discussion.posts;
  contact jr_discussion.requests;
begin
  if p_action = 'request' then
    if not jr_discussion.is_lawyer(actor) then raise exception 'Lawyer verification is required.' using errcode = '42501'; end if;
    select * into thread from jr_discussion.posts where id = p_post for update;
    if not found or thread.hidden or not thread.open_to_lawyer or thread.owner_id = actor then
      raise exception 'This author has not requested lawyer contact.';
    end if;
    perform pg_advisory_xact_lock(hashtextextended(actor::text, 20));
    if exists (select from jr_discussion.requests where post_id = p_post and lawyer_id = actor) then return; end if;
    if (select count(*) from jr_discussion.requests where lawyer_id = actor and created_at > now() - interval '1 day') >= 8 then
      raise exception 'You have reached the daily limit for requests.';
    end if;
    insert into jr_discussion.requests (post_id, lawyer_id) values (p_post, actor);
    return;
  end if;

  select p.* into thread from jr_discussion.posts p join jr_discussion.requests r on r.post_id = p.id
    where r.id = p_request for update of p;
  select * into contact from jr_discussion.requests where id = p_request for update;
  if not found or actor not in (thread.owner_id, contact.lawyer_id) then
    raise exception 'This conversation is unavailable.' using errcode = '42501';
  end if;
  case p_action
    when 'accept' then
      if thread.owner_id <> actor or contact.status <> 'pending' or thread.hidden or not thread.open_to_lawyer
        or not jr_discussion.is_lawyer(contact.lawyer_id) then raise exception 'This request cannot be accepted.'; end if;
      update jr_discussion.requests set status = 'accepted' where id = p_request;
    when 'decline' then
      if thread.owner_id <> actor or contact.status <> 'pending' then raise exception 'This request cannot be declined.'; end if;
      update jr_discussion.requests set status = 'declined' where id = p_request;
    when 'close' then
      update jr_discussion.requests set status = 'closed' where id = p_request and status in ('pending','accepted');
    when 'message' then
      if contact.status <> 'accepted' or thread.hidden or not jr_discussion.is_lawyer(contact.lawyer_id) then
        raise exception 'This conversation is closed for new messages.';
      end if;
      insert into jr_discussion.messages (id, request_id, sender_id, body) values (p_message, p_request, actor, btrim(p_body))
      on conflict (id) do nothing;
    else
      raise exception 'Unknown conversation action.';
  end case;
end;
$$;

create function public.community_messages(p_request uuid, p_offset integer default 0)
returns table(id uuid, body text, mine boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.id, m.body, m.sender_id = auth.uid(), m.created_at
  from jr_discussion.messages m join jr_discussion.requests r on r.id = m.request_id
    join jr_discussion.posts p on p.id = r.post_id
  where r.id = p_request and jr_discussion.actor() in (p.owner_id, r.lawyer_id)
  order by m.created_at desc, m.id desc limit 40 offset greatest(p_offset, 0);
$$;

create function public.community_moderation(p_action text, p_target uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := jr_discussion.actor();
  report jr_discussion.reports;
begin
  if not exists (select from jr_discussion.staff where owner_id = actor) then
    raise exception 'Moderator access is required.' using errcode = '42501';
  end if;
  case p_action
    when 'queue' then return jsonb_build_object(
      'applications', (select coalesce(jsonb_agg(to_jsonb(a)), '[]') from (
        select l.owner_id as id, l.name, l.registration, l.status, u.email as account_email
        from jr_discussion.lawyers l join auth.users u on u.id = l.owner_id
        where l.status in ('pending','approved') order by (l.status = 'pending') desc, l.created_at limit 40
      ) a),
      'reports', (select coalesce(jsonb_agg(to_jsonb(flag)), '[]') from (
        select r.id, r.post_id, r.reason, p.title, coalesce(c.body, p.body) as body
        from jr_discussion.reports r join jr_discussion.posts p on p.id = r.post_id
        left join jr_discussion.comments c on c.id = r.comment_id
        where not r.resolved order by r.created_at limit 40
      ) flag)
    );
    when 'approve' then
      if not exists (select from auth.users where id = p_target and email_confirmed_at is not null) then
        raise exception 'The applicant must confirm their account email first.';
      end if;
      update jr_discussion.lawyers set status = 'approved', verified_until =
        least(now() + interval '90 days', (date_trunc('year', now() at time zone 'America/Jamaica') + interval '1 year') at time zone 'America/Jamaica')
      where owner_id = p_target and status in ('pending','approved');
    when 'reject' then
      update jr_discussion.lawyers set status = 'declined' where owner_id = p_target and status = 'pending';
    when 'revoke' then
      update jr_discussion.lawyers set status = 'revoked', verified_until = null where owner_id = p_target and status = 'approved';
    when 'dismiss' then
      update jr_discussion.reports set resolved = true where id = p_target;
    when 'hide' then
      select * into report from jr_discussion.reports where id = p_target and not resolved;
      if not found then raise exception 'This report has already been reviewed.'; end if;
      if report.comment_id is null then
        update jr_discussion.posts set hidden = true where id = report.post_id;
      else
        update jr_discussion.comments set hidden = true where id = report.comment_id;
      end if;
      update jr_discussion.reports set resolved = true where post_id = report.post_id and comment_id is not distinct from report.comment_id;
    else
      raise exception 'Unknown moderation action.';
  end case;
  return null;
end;
$$;

revoke execute on function public.community_feed(uuid,text,boolean,integer,boolean), public.community_comments(uuid,integer),
  public.community_publish(uuid,text,text,text,text,boolean,boolean), public.community_interact(text,uuid,uuid,text,text,boolean),
  public.community_account(), public.community_apply(text,text), public.community_inbox(integer),
  public.community_connect(text,uuid,uuid,text,uuid), public.community_messages(uuid,integer),
  public.community_moderation(text,uuid) from public, anon, authenticated;

grant execute on function public.community_feed(uuid,text,boolean,integer,boolean), public.community_comments(uuid,integer) to anon, authenticated;
grant execute on function public.community_publish(uuid,text,text,text,text,boolean,boolean), public.community_interact(text,uuid,uuid,text,text,boolean),
  public.community_account(), public.community_apply(text,text), public.community_inbox(integer),
  public.community_connect(text,uuid,uuid,text,uuid), public.community_messages(uuid,integer),
  public.community_moderation(text,uuid) to authenticated;
