-- CivicConnect RLS and access controls for the CURRENT live schema.
-- Review before running. This migration intentionally uses safe views
-- for complaint reads so public users cannot retrieve reporter user_id.

BEGIN;

-- 1. Enable RLS on all application tables.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_actions ENABLE ROW LEVEL SECURITY;

-- 2. Helper functions. SECURITY DEFINER lets policies check complaint
-- ownership without granting clients direct SELECT on complaints.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.owns_complaint(p_complaint_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.id = p_complaint_id
      AND c.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.can_access_complaint(p_complaint_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.id = p_complaint_id
      AND (c.is_public = true OR c.user_id = auth.uid() OR public.is_admin())
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.owns_complaint(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_access_complaint(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owns_complaint(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_complaint(uuid) TO anon, authenticated;

-- 3. Profiles. Profile creation remains the responsibility of the
-- auth.users trigger; clients cannot insert profiles directly.
DROP POLICY IF EXISTS profiles_select_own_or_admin ON public.profiles;
CREATE POLICY profiles_select_own_or_admin
ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS profiles_update_own_or_admin ON public.profiles;
CREATE POLICY profiles_update_own_or_admin
ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid() OR public.is_admin())
WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.role := 'citizen';
    ELSE
      NEW.role := OLD.role;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
DROP TRIGGER IF EXISTS trg_prevent_profile_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_role_escalation
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- 4. Departments.
DROP POLICY IF EXISTS departments_read ON public.departments;
CREATE POLICY departments_read
ON public.departments FOR SELECT TO anon, authenticated
USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS departments_admin_write ON public.departments;
CREATE POLICY departments_admin_write
ON public.departments FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 5. Complaints. Clients do not receive SELECT on the base table.
-- They read through the safe views created below.
DROP POLICY IF EXISTS complaints_select_public_or_owner_or_admin ON public.complaints;
DROP POLICY IF EXISTS complaints_insert_own ON public.complaints;
CREATE POLICY complaints_insert_own
ON public.complaints FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS complaints_update_owner_limited ON public.complaints;
CREATE POLICY complaints_update_owner_limited
ON public.complaints FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.is_admin())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS complaints_admin_delete ON public.complaints;
CREATE POLICY complaints_admin_delete
ON public.complaints FOR DELETE TO authenticated
USING (public.is_admin());

-- Allow authenticated users to retrieve the ID of their own complaints
-- (and allow admins to retrieve IDs for administrative workflows).
DROP POLICY IF EXISTS complaints_select_own_id ON public.complaints;
CREATE POLICY complaints_select_own_id
ON public.complaints FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE OR REPLACE FUNCTION public.protect_complaint_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.user_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'Cannot submit a complaint for another user.';
      END IF;
      NEW.status := 'Submitted';
      NEW.department_id := NULL;
      NEW.created_at := now();
      NEW.updated_at := now();
    ELSE
      IF NEW.id IS DISTINCT FROM OLD.id
        OR NEW.user_id IS DISTINCT FROM OLD.user_id
        OR NEW.reference_no IS DISTINCT FROM OLD.reference_no
        OR NEW.status IS DISTINCT FROM OLD.status
        OR NEW.department_id IS DISTINCT FROM OLD.department_id
        OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
        RAISE EXCEPTION 'Only administrators can change protected complaint fields.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_complaint_fields ON public.complaints;
CREATE TRIGGER trg_protect_complaint_fields
BEFORE INSERT OR UPDATE ON public.complaints
FOR EACH ROW EXECUTE FUNCTION public.protect_complaint_fields();

-- Safe public-facing view: deliberately omits user_id.
-- This is a normal owner-rights view; its WHERE clause enforces row visibility.
CREATE OR REPLACE VIEW public.public_complaints
WITH (security_barrier = true) AS
SELECT id, reference_no, title, description, category, status,
       address, latitude, longitude, department_id, is_public,
       created_at, updated_at
FROM public.complaints
WHERE is_public = true
   OR user_id = auth.uid()
   OR public.is_admin();

-- Admin-only view includes reporter identity. Its predicate is mandatory.
CREATE OR REPLACE VIEW public.admin_complaints
WITH (security_barrier = true) AS
SELECT id, reference_no, user_id, title, description, category, status,
       address, latitude, longitude, department_id, is_public,
       created_at, updated_at
FROM public.complaints
WHERE public.is_admin();

-- 6. Complaint images. uploaded_by is not granted on the base table.
DROP POLICY IF EXISTS images_select_public_or_owner_or_admin ON public.complaint_images;
CREATE POLICY images_select_public_or_owner_or_admin
ON public.complaint_images FOR SELECT TO anon, authenticated
USING (public.can_access_complaint(complaint_id));

DROP POLICY IF EXISTS images_insert_owner_or_admin ON public.complaint_images;
DROP POLICY IF EXISTS images_insert_own ON public.complaint_images;
CREATE POLICY images_insert_own
ON public.complaint_images FOR INSERT TO authenticated
WITH CHECK (
  uploaded_by = auth.uid()
  AND (
    (image_type = 'evidence' AND public.owns_complaint(complaint_id))
    OR (image_type = 'resolution' AND public.is_admin())
  )
);

-- 7. Votes. Individual rows are visible only to their voter.
DROP POLICY IF EXISTS votes_select ON public.complaint_votes;
DROP POLICY IF EXISTS votes_select_own ON public.complaint_votes;
CREATE POLICY votes_select_own
ON public.complaint_votes FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS votes_insert_own ON public.complaint_votes;
CREATE POLICY votes_insert_own
ON public.complaint_votes FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND public.can_access_complaint(complaint_id)
);

DROP POLICY IF EXISTS votes_delete_own ON public.complaint_votes;
CREATE POLICY votes_delete_own
ON public.complaint_votes FOR DELETE TO authenticated
USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.get_complaint_vote_count(p_complaint_id uuid)
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
SET row_security = off
AS $$
  SELECT COUNT(*)
  FROM public.complaint_votes v
  WHERE v.complaint_id = p_complaint_id
    AND public.can_access_complaint(p_complaint_id);
$$;
REVOKE ALL ON FUNCTION public.get_complaint_vote_count(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_complaint_vote_count(uuid) TO anon, authenticated;

-- 8. Complaint updates. Public/owner/admin can read visible history;
-- only admins can write official status history.
DROP POLICY IF EXISTS updates_select_public_or_owner_or_admin ON public.complaint_updates;
CREATE POLICY updates_select_public_or_owner_or_admin
ON public.complaint_updates FOR SELECT TO anon, authenticated
USING (public.can_access_complaint(complaint_id));

DROP POLICY IF EXISTS updates_insert_admin_or_owner_submit ON public.complaint_updates;
DROP POLICY IF EXISTS updates_insert_admin_only ON public.complaint_updates;
CREATE POLICY updates_insert_admin_only
ON public.complaint_updates FOR INSERT TO authenticated
WITH CHECK (public.is_admin() AND updated_by = auth.uid());

-- 9. Notifications.
DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own
ON public.notifications FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_insert_admin_or_system ON public.notifications;
DROP POLICY IF EXISTS notifications_insert_admin_only ON public.notifications;
CREATE POLICY notifications_insert_admin_only
ON public.notifications FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS notifications_update_own ON public.notifications;
CREATE POLICY notifications_update_own
ON public.notifications FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 10. Admin audit actions.
DROP POLICY IF EXISTS admin_actions_select_admin ON public.admin_actions;
CREATE POLICY admin_actions_select_admin
ON public.admin_actions FOR SELECT TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS admin_actions_insert_admin ON public.admin_actions;
CREATE POLICY admin_actions_insert_admin
ON public.admin_actions FOR INSERT TO authenticated
WITH CHECK (public.is_admin() AND admin_id = auth.uid());

-- 11. Explicit table/column privileges. Revoke broad defaults first.
REVOKE ALL ON public.profiles, public.departments, public.complaints,
  public.complaint_images, public.complaint_votes, public.complaint_updates,
  public.notifications, public.admin_actions FROM anon, authenticated;

-- Profiles: RLS limits rows to own profile or admins.
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;

-- Departments: public active department directory; admin-only writes via RLS.
GRANT SELECT ON public.departments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.departments TO authenticated;

-- Complaints: no direct base-table SELECT; read via views.
GRANT INSERT (reference_no, user_id, title, description, category,
              address, latitude, longitude, is_public)
ON public.complaints TO authenticated;
GRANT SELECT (id) ON public.complaints TO authenticated;
GRANT UPDATE (title, description, category, address, latitude,
              longitude, is_public, status, department_id)
ON public.complaints TO authenticated;
GRANT DELETE ON public.complaints TO authenticated;
GRANT SELECT ON public.public_complaints TO anon, authenticated;
GRANT SELECT ON public.admin_complaints TO authenticated;

-- Images: hide uploaded_by from direct client reads.
GRANT SELECT (id, complaint_id, storage_path, image_type, created_at)
ON public.complaint_images TO anon, authenticated;
GRANT INSERT (complaint_id, uploaded_by, storage_path, image_type)
ON public.complaint_images TO authenticated;

-- Votes: user_id is visible only on the caller's own rows due to RLS.
GRANT SELECT, INSERT, DELETE ON public.complaint_votes TO authenticated;

-- Updates: do not expose updated_by in the general client query.
GRANT SELECT (id, complaint_id, old_status, new_status, remarks, created_at)
ON public.complaint_updates TO anon, authenticated;
GRANT INSERT (complaint_id, updated_by, old_status, new_status, remarks)
ON public.complaint_updates TO authenticated;

-- Notifications: users can read their own and mark only is_read.
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (is_read) ON public.notifications TO authenticated;
GRANT INSERT (user_id, complaint_id, title, message, notification_type, is_read)
ON public.notifications TO authenticated;

-- Admin audit records.
GRANT SELECT, INSERT ON public.admin_actions TO authenticated;

COMMIT;

-- IMPORTANT:
-- 1. public_complaints omits reporter user_id; admin_complaints is admin-only.
-- 2. Frontend complaint reads must use public_complaints/admin_complaints.
-- 3. Frontend vote totals must call get_complaint_vote_count(p_complaint_id).
-- 4. Public Storage buckets still expose any object URL to anyone who has it.
