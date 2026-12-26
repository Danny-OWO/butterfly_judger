-- Run after schema.sql in Supabase SQL Editor. Only database operators
-- can manage membership. Never trust a username or editable user metadata.
begin;
create schema if not exists private;
create table if not exists private.leaderboard_admins (
    user_id uuid primary key references auth.users(id) on delete cascade
);
revoke all on private.leaderboard_admins from public, anon, authenticated;
alter table private.leaderboard_admins enable row level security;

create or replace function public.is_leaderboard_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
    select exists (
        select 1 from private.leaderboard_admins where user_id = auth.uid()
    );
$$;

create or replace function public.admin_leaderboard()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
begin
    if not public.is_leaderboard_admin() then
        raise exception 'Administrator access required' using errcode = '42501';
    end if;

    -- One JSON result avoids truncation at the Data API row limit.
    return (
        with solved as (
            select user_id, array_agg(distinct problem_id order by problem_id) as problems
            from public.submissions where status = 'AC' group by user_id
        ), students as (
            select u.id, coalesce(nullif(split_part(u.email, '@', 1), ''),
                                  u.raw_user_meta_data ->> 'username', '匿名') as username,
                   coalesce(s.problems, '{}'::text[]) as problems
            from auth.users u left join solved s on s.user_id = u.id
            where u.deleted_at is null
        )
        select coalesce(jsonb_agg(jsonb_build_object(
            'username', username, 'problems', problems
        ) order by cardinality(problems) desc, username, id), '[]'::jsonb)
        from students
    );
end;
$$;
revoke execute on function public.is_leaderboard_admin(), public.admin_leaderboard()
    from public, anon, authenticated;
grant execute on function public.is_leaderboard_admin(), public.admin_leaderboard()
    to authenticated;
commit;
