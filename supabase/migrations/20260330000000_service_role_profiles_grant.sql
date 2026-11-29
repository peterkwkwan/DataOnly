-- Reviews list (service_role display_name lookup) needs a table GRANT.
-- Paste in the Supabase SQL editor. Safe to re-run.
-- Same class as 20260318000000_service_role_creators_grant.sql.

grant select on public.profiles to service_role;
