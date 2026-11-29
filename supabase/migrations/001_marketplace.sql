begin;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 first_name text not null default '', last_name text not null default '',
 location text not null default '', bio text not null default '', photo_url text,
 created_at timestamptz not null default now()
);
create table public.identity_checks (
 member_id uuid primary key references public.profiles(id),
 status text not null default 'unverified' check(status in ('unverified','pending','verified','failed')),
 provider_reference text unique, verified_at timestamptz
);
create table public.weddings (
 id uuid primary key default gen_random_uuid(), host_id uuid not null references public.profiles(id),
 title text not null, location text not null, wedding_date date not null,
 style text not null, description text not null, photo_url text,
 price_cents integer not null check(price_cents>0), seats integer not null check(seats between 1 and 100),
 status text not null default 'draft' check(status in ('draft','published','cancelled','completed')),
 created_at timestamptz not null default now()
);
create table public.invitations (
 id uuid primary key default gen_random_uuid(), wedding_id uuid not null references public.weddings(id),
 guest_id uuid not null references public.profiles(id), intro text not null check(length(intro) between 12 and 1000),
 status text not null default 'pending' check(status in ('pending','accepted','declined','withdrawn')),
 created_at timestamptz not null default now(), unique(wedding_id,guest_id)
);
create table public.bookings (
 id uuid primary key default gen_random_uuid(), invitation_id uuid not null unique references public.invitations(id),
 amount_cents integer not null check(amount_cents>0),
 payment_status text not null default 'unpaid' check(payment_status in ('unpaid','paid','refunded','disputed')),
 attendance_status text not null default 'pending' check(attendance_status in ('pending','attended','no_show')),
 payout_status text not null default 'blocked' check(payout_status in ('blocked','ready','paid')),
 payment_reference text unique, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.identity_checks enable row level security;
alter table public.weddings enable row level security;
alter table public.invitations enable row level security;
alter table public.bookings enable row level security;
create policy profile_self_read on public.profiles for select to authenticated using(id=auth.uid());
create policy profile_self_insert on public.profiles for insert to authenticated with check(id=auth.uid());
create policy profile_self_update on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy identity_self_read on public.identity_checks for select to authenticated using(member_id=auth.uid());
create policy wedding_public_read on public.weddings for select to anon,authenticated using(status='published' or host_id=auth.uid());
create policy wedding_draft_insert on public.weddings for insert to authenticated with check(host_id=auth.uid() and status='draft');
create policy wedding_draft_update on public.weddings for update to authenticated using(host_id=auth.uid() and status='draft') with check(host_id=auth.uid() and status='draft');
create policy invitation_participant_read on public.invitations for select to authenticated using(guest_id=auth.uid() or exists(select 1 from public.weddings w where w.id=wedding_id and w.host_id=auth.uid()));
create policy booking_participant_read on public.bookings for select to authenticated using(exists(select 1 from public.invitations i where i.id=invitation_id));
revoke all on public.identity_checks,public.bookings,public.invitations from anon,authenticated;
grant select on public.identity_checks,public.bookings,public.invitations to authenticated;
revoke all on public.profiles,public.weddings from anon,authenticated;
grant select on public.weddings to anon,authenticated;
grant select,insert,update on public.profiles to authenticated;
grant insert,update on public.weddings to authenticated;
create function public.publish_wedding(wedding uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.identity_checks where member_id=auth.uid() and status='verified') then raise exception 'Host verification required'; end if;
 update public.weddings set status='published' where id=wedding and host_id=auth.uid() and status='draft' and wedding_date>current_date;
 if not found then raise exception 'Wedding not eligible'; end if;
end; $$;
create function public.request_invitation(wedding uuid, introduction text) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.weddings where id=wedding and status='published' and host_id<>auth.uid() and wedding_date>current_date) then raise exception 'Wedding unavailable'; end if;
 insert into public.invitations(wedding_id,guest_id,intro) values(wedding,auth.uid(),introduction) returning id into result;
 return result;
end; $$;
create function public.decide_invitation(invitation uuid, accept boolean) returns void language plpgsql security definer set search_path='' as $$
declare w public.weddings%rowtype; i public.invitations%rowtype;
begin
 select * into i from public.invitations where id=invitation;
 select * into w from public.weddings where id=i.wedding_id for update;
 if auth.uid() is null or w.host_id is distinct from auth.uid() or w.status<>'published' or w.wedding_date<=current_date then raise exception 'Not authorized or wedding unavailable'; end if;
 if accept and (select count(*) from public.invitations where wedding_id=w.id and status='accepted')>=w.seats then raise exception 'No seats available'; end if;
 update public.invitations set status=case when accept then 'accepted' else 'declined' end where id=invitation and status='pending';
 if not found then raise exception 'Invitation already decided'; end if;
 if accept then insert into public.bookings(invitation_id,amount_cents) values(invitation,w.price_cents); end if;
end; $$;
revoke all on function public.publish_wedding(uuid),public.request_invitation(uuid,text),public.decide_invitation(uuid,boolean) from public;
grant execute on function public.publish_wedding(uuid),public.request_invitation(uuid,text),public.decide_invitation(uuid,boolean) to authenticated;
commit;
