begin;
insert into auth.users(id) values ('b119f023-e589-4b5b-8edb-f9292a3570f3'),('ab9e9a8d-1286-49ff-9f95-60a451a33180');
set local role authenticated;
set local request.jwt.claim.sub = 'b119f023-e589-4b5b-8edb-f9292a3570f3';
insert into public.research_libraries(collections) values ('[{"name":"First","items":[]}]');
do $$ begin
  if (select count(*) from public.research_libraries) <> 1 then raise exception 'Owner read failed'; end if;
  update public.research_libraries set revision=2 where revision=1;
  if not found then raise exception 'Update failed'; end if;
  update public.research_libraries set revision=3 where revision=1;
  if found then raise exception 'Stale write'; end if;
end $$;
set local request.jwt.claim.sub = 'ab9e9a8d-1286-49ff-9f95-60a451a33180';
do $$ begin
  if exists(select 1 from public.research_libraries) then raise exception 'cross read'; end if;
  update public.research_libraries set revision=4;
  if found then raise exception 'cross update'; end if;
  begin
    insert into public.research_libraries(owner_id,collections) values ('b119f023-e589-4b5b-8edb-f9292a3570f3','[{}]');
    raise exception 'cross insert allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
select 'isolation passed' as result;
rollback;