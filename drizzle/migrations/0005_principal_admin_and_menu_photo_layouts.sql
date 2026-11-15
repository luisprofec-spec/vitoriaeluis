ALTER TABLE public.panel_admins ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'admin';
ALTER TABLE public.panel_admins ADD COLUMN IF NOT EXISTS invite_token uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE public.panel_admins ADD COLUMN IF NOT EXISTS invited_by_email text;
UPDATE public.panel_admins SET invite_token = token, invited_by_email = (SELECT email FROM auth.users WHERE id = panel_admins.invited_by);
COMMENT ON COLUMN public.panel_admins.token IS 'DEPRECATED: replaced by invite_token; kept for legacy links.';
COMMENT ON COLUMN public.panel_admins.invited_by IS 'DEPRECATED: use invited_by_email for display; kept as UUID for legacy clients.';
ALTER TABLE public.custom_menus ADD COLUMN IF NOT EXISTS images jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.custom_menus ADD COLUMN IF NOT EXISTS media_type text NOT NULL DEFAULT 'photos';
ALTER TABLE public.custom_menus ADD COLUMN IF NOT EXISTS media_size text NOT NULL DEFAULT 'medium';
ALTER TABLE public.custom_menus ADD COLUMN IF NOT EXISTS media_mode text NOT NULL DEFAULT 'grid';
ALTER TABLE public.custom_menus ADD COLUMN IF NOT EXISTS media_position text NOT NULL DEFAULT 'above';
UPDATE public.custom_menus SET images = jsonb_build_array(jsonb_build_object('url',image_url,'link_url','','caption','')) WHERE image_url <> '' AND images = '[]'::jsonb;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.panel_admins TO authenticated;
GRANT ALL ON public.panel_admins TO service_role;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) OR (_role = 'admin' AND EXISTS (SELECT 1 FROM public.panel_admins p JOIN auth.users u ON u.id = _user_id WHERE u.email_confirmed_at IS NOT NULL AND (p.user_id = u.id OR lower(trim(p.email)) = lower(trim(u.email)))))
$$;
CREATE OR REPLACE FUNCTION public.validate_panel_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN
  IF OLD.role = 'principal' THEN RAISE EXCEPTION 'principal admin cannot be deleted'; END IF;
  IF OLD.user_id = auth.uid() THEN RAISE EXCEPTION 'cannot revoke yourself'; END IF;
  RETURN OLD;
 END IF;
 NEW.email := lower(trim(NEW.email));
 IF NEW.email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR NEW.role NOT IN ('principal','admin') THEN RAISE EXCEPTION 'invalid administrator'; END IF;
 IF TG_OP = 'UPDATE' AND OLD.role = 'principal' AND (NEW.email <> OLD.email OR NEW.role <> OLD.role OR (OLD.status = 'active' AND NEW.status <> 'active') OR (OLD.user_id IS NOT NULL AND NEW.user_id IS DISTINCT FROM OLD.user_id)) THEN RAISE EXCEPTION 'principal admin cannot be downgraded'; END IF;
 IF auth.uid() IS NOT NULL AND NEW.role = 'principal' AND (TG_OP = 'INSERT' OR OLD.role <> 'principal') THEN RAISE EXCEPTION 'principal assignment is protected'; END IF;
 IF NEW.user_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = NEW.user_id AND lower(trim(email)) = NEW.email AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'verified email must match'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS validate_panel_admin ON public.panel_admins;
CREATE TRIGGER validate_panel_admin BEFORE INSERT OR UPDATE OR DELETE ON public.panel_admins FOR EACH ROW EXECUTE FUNCTION public.validate_panel_admin();
DROP POLICY IF EXISTS "admin invite" ON public.panel_admins;
DROP POLICY IF EXISTS "admin read panel admins" ON public.panel_admins;
CREATE POLICY "administrators manage panel" ON public.panel_admins FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE OR REPLACE FUNCTION public.check_admin_invite_status(check_email text) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT CASE WHEN length(trim(check_email)) NOT BETWEEN 3 AND 254 THEN 'not_found' WHEN EXISTS (SELECT 1 FROM public.panel_admins WHERE lower(email) = lower(trim(check_email))) THEN CASE WHEN EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = lower(trim(check_email)) AND email_confirmed_at IS NOT NULL) THEN 'active' ELSE coalesce((SELECT status FROM public.panel_admins WHERE lower(email)=lower(trim(check_email)) LIMIT 1),'not_found') END ELSE 'not_found' END
$$;
REVOKE ALL ON FUNCTION public.check_admin_invite_status(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_admin_invite_status(text) TO anon,authenticated;
CREATE OR REPLACE FUNCTION public.revoke_panel_admin(_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.panel_admins;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
 SELECT * INTO r FROM public.panel_admins WHERE id = _id FOR UPDATE;
 IF NOT FOUND THEN RETURN; END IF;
 IF r.role = 'principal' THEN RAISE EXCEPTION 'principal admin cannot be revoked'; END IF;
 IF r.user_id = auth.uid() THEN RAISE EXCEPTION 'cannot revoke yourself'; END IF;
 IF r.user_id IS NOT NULL THEN DELETE FROM public.user_roles WHERE user_id = r.user_id AND role = 'admin'; END IF;
 DELETE FROM public.panel_admins WHERE id = _id;
END $$;
REVOKE ALL ON FUNCTION public.revoke_panel_admin(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.revoke_panel_admin(uuid) TO authenticated;
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['site_settings','guests','gifts','contributions','messages','custom_menus'] LOOP
  EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON public.%I TO authenticated',t);
  EXECUTE format('DROP POLICY IF EXISTS "shared administrators manage" ON public.%I',t);
  EXECUTE format('CREATE POLICY "shared administrators manage" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''))',t);
 END LOOP;
END $$;
DROP POLICY IF EXISTS "admin menu media" ON storage.objects;
CREATE POLICY "admin menu media" ON storage.objects FOR ALL TO authenticated USING (bucket_id='menu-media' AND public.has_role(auth.uid(),'admin')) WITH CHECK (bucket_id='menu-media' AND public.has_role(auth.uid(),'admin'));
