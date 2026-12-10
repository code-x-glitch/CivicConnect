# CivicConnect

CivicConnect is a full-stack civic issue reporting and community engagement web app. Citizens can report local infrastructure problems with photos and a map location, track status updates, and support community issues. Admins can review, assign, update, and resolve reports.

## Stack
- Frontend: React + TypeScript + Vite
- Styling: Tailwind v4 + custom design tokens (Berkeley Mono / OpenCode design system)
- Motion: Framer Motion available (used sparingly)
- Maps: Leaflet + OpenStreetMap (react-leaflet)
- Charts: Recharts
- Forms/validation: React Hook Form + Zod (light usage)
- Backend: Supabase ((PostgreSQL, Auth, Storage, RLS, Realtime-ready))

## Modes
- **Demo mode (no Supabase env):** runs fully in-browser using localStorage seed data. Useful for UI/dev preview.
- **Supabase mode:** set env vars and apply migrations for real auth/db/storage/RLS.

## Quick start (local)
```bash
npm install
cp .env.example .env   # optional: add Supabase keys for real backend
npm run dev
```
Build:
```bash
npm run build
npm run preview
```

## Supabase setup (real backend)
1. Create a Supabase project.
2. In SQL editor, run migrations in order:
   - `supabase/migrations/001_init.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/seed.sql`
3. Create Storage buckets (public or with policies as needed):
   - `complaint-evidence`
   - `complaint-resolutions`
   - `profile-avatars`
   Recommended bucket policies: authenticated users can upload to their own folder prefix; public read for public complaint images (or use signed URLs and adjust client).
4. Auth settings:
   - Enable Email auth.
   - Configure site URL / redirect URLs (include `/reset-password`).
5. Create an admin user securely (never from client):
   - Sign up user via Auth, then run:
   ```sql
   update public.profiles set role='admin' where email='admin@yourdomain.com';
   ```
6. Copy `.env.example` to `.env` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Environment variables
See `.env.example`.
- `VITE_SUPABASE_URL` — Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — Supabase anon/public key (safe for client with RLS).
Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend env.

## Security notes
- Roles are forced to `citizen` on signup by DB trigger.
- DB trigger prevents non-admin role/account_status escalation.
- RLS policies restrict reads/writes; complaint admin fields protected by trigger.
- Admin actions should be performed by authenticated admin users; sensitive ops can be moved to Edge Functions.
- File uploads validated client-side (type/size/count); add Storage policies for server-side enforcement.

## Project structure
```
src/
  components/ (layout, maps, ui)
  contexts/ (AuthContext, DataContext)
  lib/ (supabase client)
  pages/ (public, citizen, admin)
  routes/ (guards)
  services/ (local demo store)
  types/ utils/
supabase/
  migrations/ seed.sql
```

## Demo accounts (local demo mode)
- Citizen: `asha@example.com` / any password
- Admin: `admin@civicconnect.local` / any password

## Testing checklist
- Auth: sign up/login/logout/reset, protected routes, role routing.
- Complaints: create with photos + map location, reference number, appears in My Reports/Explore.
- Voting: one vote per user, toggle.
- Admin: status/assignment/remarks/resolution photos, history recorded.
- Notifications: created on submit/update, mark read.
- RLS: verify with Supabase policies (citizen cannot change status/roles).
- Responsive: mobile nav, forms, map, tables.

## Deployment
- Frontend: Vercel/Netlify/static hosting (`npm run build`, deploy `dist/`).
- Backend: Supabase managed (apply migrations + storage + auth config).
- Set env vars in hosting provider.

## Notes
- Map tiles: OpenStreetMap (respect usage policy).
- No AI features included by design.
