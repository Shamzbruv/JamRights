begin;

select '1..1';

insert into auth.users (id) values
  ('23543304-ef0b-407d-842c-3ff2dbc5901f'),
  ('b66e01e4-a91e-439b-8f87-0a942a96a0a8');

set local role authenticated;
set local request.jwt.claim.sub = '23543304-ef0b-407d-842c-3ff2dbc5901f';

insert into public.matters (id, owner_id, title, deadline)
values ('de70672c-1045-4230-bf0f-ca0b9ddbdde1', '23543304-ef0b-407d-842c-3ff2dbc5901f', 'Synthetic test matter', '2026-12-01');

do $$
declare
  changed integer;
begin
  assert (select count(*) = 1 from public.matters), 'Owner must be able to read their matter';

  update public.matters set status = 'closed' where revision = 1;
  get diagnostics changed = row_count;
  assert changed = 1, 'The matching revision must be editable';
  assert (select revision = 2 from public.matters), 'The revision must increase on update';

  delete from public.matters where revision = 1;
  get diagnostics changed = row_count;
  assert changed = 0, 'A stale revision must not be deleted';

  begin
    update public.matters set owner_id = 'b66e01e4-a91e-439b-8f87-0a942a96a0a8';
    raise exception 'Clients must not be able to reassign matters';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

set local request.jwt.claim.sub = 'b66e01e4-a91e-439b-8f87-0a942a96a0a8';

do $$
declare
  changed integer;
begin
  assert not exists (select from public.matters), 'Other accounts must not see the record';

  update public.matters set title = 'Changed by a different account';
  get diagnostics changed = row_count;
  assert changed = 0, 'Other accounts must not edit the record';

  delete from public.matters;
  get diagnostics changed = row_count;
  assert changed = 0, 'Other accounts must not delete the record';

  begin
    insert into public.matters (owner_id, title) values ('23543304-ef0b-407d-842c-3ff2dbc5901f', 'Wrong owner');
    raise exception 'Owners must match the authenticated identity';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

set local role anon;

do $$
begin
  perform id from public.matters;
  raise exception 'Anonymous clients must not have access to matters';
exception when insufficient_privilege then
  null;
end;
$$;

set local role authenticated;
set local request.jwt.claim.sub = '23543304-ef0b-407d-842c-3ff2dbc5901f';

do $$
declare
  changed integer;
begin
  delete from public.matters where revision = 2;
  get diagnostics changed = row_count;
  assert changed = 1, 'The owner must be able to delete their matter';
end;
$$;

select 'ok 1 - Only the owner can create, read, edit and delete their matters';
rollback;
