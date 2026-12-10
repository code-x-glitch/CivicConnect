-- CivicConnect demo seed (run after migrations). Safe to re-run for departments.
insert into public.departments (name, description) values
  ('Roads & Transport', 'Road repair, potholes, footpaths.'),
  ('Sanitation', 'Garbage collection and public cleanliness.'),
  ('Water Works', 'Leakage, supply, drainage.'),
  ('Electrical', 'Streetlights and public electrical issues.')
on conflict (name) do nothing;

-- NOTE: Create users via Supabase Auth UI/API first, then promote an admin by email:
-- update public.profiles set role='admin' where email='admin@yourdomain.com';
-- Do NOT allow role changes from client app.
