begin;

select '1..1';

insert into auth.users (id, email, email_confirmed_at) values
  ('c0000000-0000-4000-8000-000000000001', 'jr-test-author@example.test', now()),
  ('c0000000-0000-4000-8000-000000000002', 'jr-test-lawyer@example.test', now()),
  ('c0000000-0000-4000-8000-000000000003', 'jr-test-reader@example.test', now()),
  ('c0000000-0000-4000-8000-000000000004', 'jr-test-moderator@example.test', now());
insert into jr_discussion.staff values ('c0000000-0000-4000-8000-000000000004');

set local role authenticated;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000001';
do $$ begin perform public.community_publish('c0000000-0000-4000-8000-000000000010', 'housing', 'A resident',
  'Question about a repair', 'How have others recorded requests about repairs?', true, true); end; $$;
do $$ begin perform public.community_publish('c0000000-0000-4000-8000-000000000011', 'work', 'A resident',
  'Question about a shift', 'What details helped people prepare for a discussion?', false, true); end; $$;

set local role anon;
set local request.jwt.claim.sub = '';
do $$
begin
  assert exists (select from public.community_feed(p_post => 'c0000000-0000-4000-8000-000000000010') where not mine and not liked);
  assert not exists (select from public.community_feed(p_topic => 'housing', p_queue => true));
  assert not has_function_privilege('anon', 'public.community_inbox(integer)', 'EXECUTE');
  assert not has_schema_privilege('anon', 'jr_discussion', 'USAGE');
end;
$$;

set local role authenticated;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000002';
do $$ begin perform public.community_interact('comment', 'c0000000-0000-4000-8000-000000000010',
  'c0000000-0000-4000-8000-000000000020', 'Another resident', 'It helped me to keep dated notes.'); end; $$;
do $$ begin perform public.community_interact('like', 'c0000000-0000-4000-8000-000000000010', p_flag => true); end; $$;
do $$ begin perform public.community_interact('like', 'c0000000-0000-4000-8000-000000000010', p_flag => true); end; $$;
do $$ begin perform public.community_apply('Test Applicant', '0012345678'); end; $$;
do $$
begin
  assert exists (select from public.community_feed(p_post => 'c0000000-0000-4000-8000-000000000010') where likes = 1 and comments = 1 and liked and not mine);
  assert not (public.community_account()->>'lawyer')::boolean;
  begin
    perform public.community_connect('request', p_post => 'c0000000-0000-4000-8000-000000000010');
    raise exception 'Unverified account could contact member';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.community_moderation('queue');
    raise exception 'Non-moderator could read moderation queue';
  exception when insufficient_privilege then null;
  end;
end;
$$;

set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000004';
do $$ begin perform public.community_moderation('approve', 'c0000000-0000-4000-8000-000000000002'); end; $$;

set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000002';
do $$
declare request_id uuid;
begin
  assert (public.community_account()->>'lawyer')::boolean;
  assert exists (select from public.community_feed(p_queue => true) where id = 'c0000000-0000-4000-8000-000000000010');
  assert not exists (select from public.community_feed(p_queue => true) where id = 'c0000000-0000-4000-8000-000000000011');
  perform public.community_connect('request', p_post => 'c0000000-0000-4000-8000-000000000010');
  select id into request_id from public.community_inbox() where post_id = 'c0000000-0000-4000-8000-000000000010';
  perform set_config('test.community_request', request_id::text, true);
  begin
    perform public.community_connect('message', p_request => request_id, p_body => 'Synthetic message', p_message => gen_random_uuid());
    raise exception 'Request could send before consent' using errcode = '22000';
  exception when raise_exception then null;
  end;
end;
$$;

set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000001';
do $$ begin perform public.community_connect('accept', p_request => current_setting('test.community_request')::uuid); end; $$;
do $$ begin perform public.community_connect('message', p_request => current_setting('test.community_request')::uuid,
  p_body => 'Synthetic message for the verified lawyer', p_message => gen_random_uuid()); end; $$;

set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000002';
do $$
begin
  assert exists (select from public.community_messages(current_setting('test.community_request')::uuid) where not mine);
end;
$$;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000003';
do $$
begin
  assert not exists (select from public.community_inbox());
  assert not exists (select from public.community_messages(current_setting('test.community_request')::uuid));
  begin
    perform public.community_connect('close', p_request => current_setting('test.community_request')::uuid);
    raise exception 'Unrelated user could close conversation';
  exception when insufficient_privilege then null;
  end;
end;
$$;
do $$ begin perform public.community_interact('report', 'c0000000-0000-4000-8000-000000000010', p_body => 'privacy'); end; $$;

set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000004';
do $$ begin perform public.community_moderation('hide', (select (r->>'id')::uuid
  from jsonb_array_elements(public.community_moderation('queue')->'reports') r
  where r->>'post_id' = 'c0000000-0000-4000-8000-000000000010')); end; $$;
do $$
begin
  assert not exists (select from public.community_feed(p_post => 'c0000000-0000-4000-8000-000000000010'));
  assert not exists (select from public.community_comments('c0000000-0000-4000-8000-000000000010'));
end;
$$;
set local request.jwt.claim.sub = 'c0000000-0000-4000-8000-000000000001';
do $$
begin
  assert exists (select from public.community_feed(p_mine => true) where hidden);
end;
$$;
do $$ begin perform public.community_interact('delete_post', 'c0000000-0000-4000-8000-000000000010'); end; $$;

select 'ok 1 - Community privacy, reactions, verification, consent and moderation';
rollback;
